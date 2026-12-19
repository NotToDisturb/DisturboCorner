import { describe, expect, mock, test } from 'bun:test';
import { renderHook, waitFor } from '@testing-library/react';
import { useFontsReady } from '@/common/hooks/useFontsReady';

describe('useFontsReady', () => {
  test('loads requested fonts, tolerates load rejection, handles empty list and missing document.fonts', async () => {
    const origFonts = Object.getOwnPropertyDescriptor(document, 'fonts');

    Object.defineProperty(document, 'fonts', {
      configurable: true,
      value: {
        load: mock((spec: string) =>
          spec.includes('Bad') ? Promise.reject(new Error('missing')) : Promise.resolve([]),
        ),
        ready: Promise.resolve(),
      },
    });

    const { result, unmount } = renderHook(() =>
      useFontsReady(['12px DINNext-Bold', '12px BadFont']),
    );
    await waitFor(() => expect(result.current).toBe(true));
    unmount();

    const emptyHook = renderHook(() => useFontsReady([]));
    await waitFor(() => expect(emptyHook.result.current).toBe(true));
    emptyHook.unmount();

    delete (document as unknown as Record<string, unknown>).fonts;
    const noFontsHook = renderHook(() => useFontsReady(['12px DINNext-Light']));
    await waitFor(() => expect(noFontsHook.result.current).toBe(true));
    noFontsHook.unmount();

    if (origFonts) {
      Object.defineProperty(document, 'fonts', origFonts);
    }
  });
});
