import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { SoHScriptPage } from '@/sections/valorant/tools/soh-script/SoHScriptPage';
import { installCanvasAndMediaMocks } from '../../helpers/canvasMocks';

describe('SoHScriptPage', () => {
  let media: ReturnType<typeof installCanvasAndMediaMocks>;

  beforeEach(() => {
    media = installCanvasAndMediaMocks();
  });

  afterEach(() => {
    media.restore();
  });

  test('supports typing, virtual keyboard, 3-state shift/caps, space, del, clear, layouts, speculative & export', async () => {
    render(<SoHScriptPage />);

    const input = screen.getByLabelText('INPUT_TEXT (ENGLISH ↔ SOH)');
    fireEvent.change(input, { target: { value: 'jq' } });
    await waitFor(() => expect(media.fakeCtx.drawImage).toHaveBeenCalled());

    fireEvent.click(screen.getByRole('button', { name: /INCLUDE_\*/i }));
    fireEvent.click(screen.getByRole('button', { name: 'ABC' }));
    fireEvent.click(screen.getByRole('button', { name: 'CLEAR' }));
    expect((input as HTMLInputElement).value).toBe('');

    const shiftBtn = screen.getByRole('button', { name: 'SHIFT' });
    fireEvent.click(shiftBtn);
    fireEvent.click(screen.getByTitle('Insert A'));
    expect((input as HTMLInputElement).value).toBe('A');

    fireEvent.click(screen.getByTitle('Insert b'));
    expect((input as HTMLInputElement).value).toBe('Ab');

    fireEvent.click(screen.getByRole('button', { name: '[ SPACE ]' }));
    expect((input as HTMLInputElement).value).toBe('Ab ');
    fireEvent.click(screen.getByRole('button', { name: 'DEL' }));
    expect((input as HTMLInputElement).value).toBe('Ab');

    fireEvent.click(shiftBtn);
    fireEvent.click(shiftBtn);
    fireEvent.click(screen.getByRole('button', { name: 'CAPS' }));
    expect(screen.getByRole('button', { name: 'SHIFT' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /EXPORT_PNG/i }));
  });

  test('tolerates null canvas context and image load errors', async () => {
    media.restore();
    media = installCanvasAndMediaMocks({ nullCtx: true });
    const s1 = render(<SoHScriptPage />);
    s1.unmount();

    media.restore();
    media = installCanvasAndMediaMocks({ failImages: true });
    render(<SoHScriptPage />);
    fireEvent.change(screen.getByLabelText('INPUT_TEXT (ENGLISH ↔ SOH)'), {
      target: { value: 'a' },
    });
    await waitFor(() => expect(screen.getByText('SOH SCRIPT TRANSLATOR')).toBeTruthy());
  });
});
