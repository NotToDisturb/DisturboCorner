import { afterEach, beforeEach, describe, expect, mock, test } from 'bun:test';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DossierGeneratorPage } from '@/sections/valorant/tools/dossiers/DossierGeneratorPage';
import { installCanvasAndMediaMocks, installMockFileReader } from '../../helpers/canvasMocks';
import { setShareHash } from '../../helpers/setShareHash';

describe('DossierGeneratorPage', () => {
  let media: ReturnType<typeof installCanvasAndMediaMocks>;

  beforeEach(() => {
    media = installCanvasAndMediaMocks();
  });

  afterEach(() => {
    media.restore();
    setShareHash(undefined);
  });

  test('renders FADE & ATLAS templates, updates fields, uploads custom portrait & downloads PNG', async () => {
    const reader = installMockFileReader('data:image/png;base64,DOS_CUSTOM');

    try {
      const { container } = render(<DossierGeneratorPage />);

      fireEvent.change(screen.getByLabelText('EXPORT FILENAME'), { target: { value: 'omen' } });
      fireEvent.change(screen.getByLabelText('HEADER'), { target: { value: 'SUBJECT: OMEN' } });
      fireEvent.change(screen.getByLabelText('BODY'), { target: { value: 'Classified notes' } });

      const user = userEvent.setup();
      await user.click(screen.getByRole('combobox', { name: 'AGENT PORTRAIT' }));
      await user.click(await screen.findByText('Custom...'));
      const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
      fireEvent.change(fileInput, {
        target: { files: [new File(['x'], 'omen.png', { type: 'image/png' })] },
      });

      await waitFor(() => expect(media.fakeCtx.drawImage).toHaveBeenCalled());

      fireEvent.click(screen.getByRole('button', { name: 'ATLAS' }));
      expect(screen.getByText('NO_PORTRAIT_SLOT_IN_ATLAS')).toBeTruthy();

      await waitFor(() => expect(media.fakeCtx.fillText).toHaveBeenCalled());
      fireEvent.click(screen.getByRole('button', { name: /DOWNLOAD_PNG/i }));
    } finally {
      reader.restore();
    }
  });

  test('opens filled in from a share link and copies the same link back', async () => {
    const writeText = mock(async (_text: string) => {});
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    const hash = '#template=atlas_dossier&filename=omen&header=Hi&body=One%0ATwo';
    setShareHash(hash);
    render(<DossierGeneratorPage />);

    expect(screen.getByRole('button', { name: 'ATLAS' }).getAttribute('aria-pressed')).toBe('true');
    for (const [label, value] of [
      ['EXPORT FILENAME', 'omen'],
      ['HEADER', 'Hi'],
      ['BODY', 'One\nTwo'],
    ]) {
      expect((screen.getByLabelText(label) as HTMLInputElement).value).toBe(value);
    }

    fireEvent.click(screen.getByRole('button', { name: 'COPY_LINK' }));
    expect(await screen.findByText('COPIED')).toBeTruthy();
    expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/valorant/dossiers${hash}`);
  });

  test('tolerates null canvas context and image load errors', async () => {
    media.restore();
    media = installCanvasAndMediaMocks({ nullCtx: true });
    const d1 = render(<DossierGeneratorPage />);
    d1.unmount();

    media.restore();
    media = installCanvasAndMediaMocks({ failImages: true });
    const d2 = render(<DossierGeneratorPage />);
    await waitFor(() => expect(screen.getByText('DOSSIER GENERATOR')).toBeTruthy());
    d2.unmount();
  });
});
