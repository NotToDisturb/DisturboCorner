import { afterEach, describe, expect, test } from 'bun:test';
import { act, renderHook } from '@testing-library/react';
import { useShareHash } from '@/sections/valorant/hooks/useShareHash';
import { setShareHash } from '../helpers/setShareHash';

afterEach(() => setShareHash(undefined));

describe('useShareHash', () => {
  test('reads the stashed share hash and follows history changes until unmounted', () => {
    const { result, unmount } = renderHook(() => useShareHash());
    expect(result.current).toBe('');

    for (const event of ['hashchange', 'popstate']) {
      act(() => {
        setShareHash(`#title=${event}`);
        window.dispatchEvent(new Event(event));
      });
      expect(result.current).toBe(`#title=${event}`);
    }
    unmount();
  });
});
