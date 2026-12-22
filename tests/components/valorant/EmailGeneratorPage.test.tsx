import { afterEach, beforeEach, describe, expect, mock, test } from 'bun:test';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EmailGeneratorPage } from '@/sections/valorant/tools/emails/EmailGeneratorPage';
import { installCanvasAndMediaMocks, installMockFileReader } from '../../helpers/canvasMocks';
import { setShareHash } from '../../helpers/setShareHash';

describe('EmailGeneratorPage', () => {
  let media: ReturnType<typeof installCanvasAndMediaMocks>;

  beforeEach(() => {
    media = installCanvasAndMediaMocks();
  });

  afterEach(() => {
    media.restore();
    setShareHash(undefined);
  });

  test('updates fields, switches template and custom portrait, renders canvas & downloads PNG', async () => {
    const reader = installMockFileReader('data:image/png;base64,EMAIL_CUSTOM');

    try {
      const { container } = render(<EmailGeneratorPage />);

      fireEvent.click(screen.getByRole('button', { name: 'K-CORP' }));
      fireEvent.change(screen.getByLabelText('SENDER'), { target: { value: 'Viper' } });
      fireEvent.change(screen.getByLabelText('RECEIVER'), { target: { value: 'Brimstone' } });
      fireEvent.change(screen.getByLabelText('TITLE'), { target: { value: 'Fracture' } });
      fireEvent.change(screen.getByLabelText('DATE'), { target: { value: '19/12/26' } });
      fireEvent.change(screen.getByLabelText('BODY'), { target: { value: 'Status nominal' } });

      const user = userEvent.setup();
      await user.click(screen.getByRole('combobox', { name: 'PORTRAIT' }));
      await user.click(await screen.findByText('Custom...'));
      const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
      fireEvent.change(fileInput, {
        target: { files: [new File(['x'], 'me.png', { type: 'image/png' })] },
      });

      await waitFor(() => expect(media.fakeCtx.drawImage).toHaveBeenCalled());
      fireEvent.click(screen.getByRole('button', { name: /DOWNLOAD_PNG/i }));
    } finally {
      reader.restore();
    }
  });

  test('opens filled in from a share link and copies the same link back', async () => {
    const writeText = mock(async (_text: string) => {});
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    const hash = '#template=k-corp&sender=Sage&title=Hi&body=One%0ATwo';
    setShareHash(hash);
    render(<EmailGeneratorPage />);

    expect(screen.getByRole('button', { name: 'K-CORP' }).getAttribute('aria-pressed')).toBe(
      'true',
    );
    for (const [label, value] of [
      ['SENDER', 'Sage'],
      ['TITLE', 'Hi'],
      ['BODY', 'One\nTwo'],
    ]) {
      expect((screen.getByLabelText(label) as HTMLInputElement).value).toBe(value);
    }

    fireEvent.click(screen.getByRole('button', { name: 'COPY_LINK' }));
    expect(await screen.findByText('COPIED')).toBeTruthy();
    expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/valorant/emails${hash}`);
  });

  test('tolerates null canvas context and image load errors', async () => {
    media.restore();
    media = installCanvasAndMediaMocks({ nullCtx: true });
    const e1 = render(<EmailGeneratorPage />);
    e1.unmount();

    media.restore();
    media = installCanvasAndMediaMocks({ failImages: true });
    const e2 = render(<EmailGeneratorPage />);
    await waitFor(() => expect(screen.getByText('EMAIL GENERATOR')).toBeTruthy());
    e2.unmount();
  });
});
