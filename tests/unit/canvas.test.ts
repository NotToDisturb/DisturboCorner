import { afterEach, describe, expect, mock, test } from 'bun:test';
import {
  clearImageCache,
  downloadCanvasPng,
  fillMultilineText,
  loadImage,
} from '@/common/utils/canvas';

describe('canvas utilities', () => {
  const OriginalImage = globalThis.Image;

  afterEach(() => {
    globalThis.Image = OriginalImage;
    clearImageCache();
  });

  test('loadImage caches regular URLs, bypasses data/blob URLs, and evicts on error', async () => {
    let createdCount = 0;

    class MockImage {
      crossOrigin = '';
      onload: (() => void) | null = null;
      onerror: ((err: unknown) => void) | null = null;
      private _src = '';
      set src(val: string) {
        createdCount += 1;
        this._src = val;
        queueMicrotask(() => {
          if (val.includes('fail')) {
            this.onerror?.(new Error('load failed'));
          } else {
            this.onload?.();
          }
        });
      }
      get src() {
        return this._src;
      }
    }

    globalThis.Image = MockImage as unknown as typeof Image;

    const first = await loadImage('/assets/test-cache.png');
    const second = await loadImage('/assets/test-cache.png');
    expect(first).toBe(second);
    expect(createdCount).toBe(1);

    await loadImage('data:image/png;base64,AAA');
    await loadImage('data:image/png;base64,AAA');
    await loadImage('blob:http://localhost/1');
    expect(createdCount).toBe(4);

    await expect(loadImage('/assets/fail-img.png')).rejects.toThrow('load failed');
    await expect(loadImage('/assets/fail-img.png')).rejects.toThrow('load failed');
    expect(createdCount).toBe(6);
  });

  test('fillMultilineText wraps words, preserves blank lines, and skips empty input', () => {
    const calls: Array<{ text: string; x: number; y: number }> = [];
    const ctx = {
      measureText: (text: string) => ({ width: text.length * 10 }),
      fillText: (text: string, x: number, y: number) => {
        calls.push({ text, x, y });
      },
    } as unknown as CanvasRenderingContext2D;

    fillMultilineText(ctx, '', 10, 20, 100, 15);
    expect(calls).toEqual([]);

    fillMultilineText(ctx, 'alpha beta gamma\n\ndelta', 10, 20, 100, 15);
    expect(calls).toEqual([
      { text: 'alpha beta', x: 10, y: 20 },
      { text: 'gamma', x: 10, y: 35 },
      { text: 'delta', x: 10, y: 65 },
    ]);
  });

  test('downloadCanvasPng appends .png when missing, revokes URL, and handles null blobs', () => {
    const clicked: string[] = [];
    const origCreateObjectURL = URL.createObjectURL;
    const origRevokeObjectURL = URL.revokeObjectURL;
    const origSetTimeout = globalThis.setTimeout;
    const origCreateElement = document.createElement.bind(document);

    URL.createObjectURL = mock(() => 'blob:mock-url');
    const revokeSpy = mock(() => {});
    URL.revokeObjectURL = revokeSpy;
    globalThis.setTimeout = ((fn: () => void) => {
      fn();
      return 1;
    }) as unknown as typeof setTimeout;
    document.createElement = mock((tag: string) => {
      const el = origCreateElement(tag);
      if (tag === 'a') {
        el.click = () => {
          clicked.push((el as HTMLAnchorElement).download);
        };
      }
      return el;
    }) as typeof document.createElement;

    try {
      const fakeCanvas = {
        toBlob: (cb: BlobCallback) => cb(new Blob(['png'], { type: 'image/png' })),
      } as unknown as HTMLCanvasElement;

      downloadCanvasPng(fakeCanvas, 'report');
      downloadCanvasPng(fakeCanvas, 'already.png');
      expect(clicked).toEqual(['report.png', 'already.png']);
      expect(revokeSpy).toHaveBeenCalledTimes(2);

      const nullBlobCanvas = {
        toBlob: (cb: BlobCallback) => cb(null),
      } as unknown as HTMLCanvasElement;
      downloadCanvasPng(nullBlobCanvas, 'empty');
      expect(clicked).toHaveLength(2);
    } finally {
      URL.createObjectURL = origCreateObjectURL;
      URL.revokeObjectURL = origRevokeObjectURL;
      globalThis.setTimeout = origSetTimeout;
      document.createElement = origCreateElement;
    }
  });
});
