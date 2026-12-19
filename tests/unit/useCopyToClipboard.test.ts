import { describe, expect, mock, test } from 'bun:test';
import { act, renderHook, waitFor } from '@testing-library/react';
import { useCopyToClipboard } from '@/common/hooks/useCopyToClipboard';

describe('useCopyToClipboard', () => {
  test('copies text, replaces active timer on rapid copy, resets, handles error and unmount', async () => {
    const writeText = mock(async (_text: string) => {});
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    const { result, unmount } = renderHook(() => useCopyToClipboard(10));

    let ok = false;
    await act(async () => {
      ok = await result.current.copy('hello');
    });
    expect(ok).toBe(true);
    expect(result.current.copiedKey).toBe('default');

    await act(async () => {
      await result.current.copy('world', 'AES');
    });
    expect(result.current.copiedKey).toBe('AES');

    await waitFor(() => expect(result.current.copiedKey).toBeNull());

    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: mock(async () => {
          throw new Error('denied');
        }),
      },
      configurable: true,
    });

    await act(async () => {
      ok = await result.current.copy('fail', 'ERR');
    });
    expect(ok).toBe(false);

    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    await act(async () => {
      await result.current.copy('cleanup', 'CLEAN');
    });
    unmount();
  });
});
