import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DossierGeneratorPage } from '@/sections/valorant/tools/dossiers/DossierGeneratorPage';
import { installCanvasAndMediaMocks, installMockFileReader } from '../../helpers/canvasMocks';

describe('DossierGeneratorPage', () => {
  let media: ReturnType<typeof installCanvasAndMediaMocks>;

  beforeEach(() => {
    media = installCanvasAndMediaMocks();
  });

  afterEach(() => {
    media.restore();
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
