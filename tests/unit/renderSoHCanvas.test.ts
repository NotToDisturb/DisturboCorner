import { describe, expect, mock, test } from 'bun:test';
import {
  measureSoHGlyphs,
  renderSoHCanvas,
  resolveSoHAssetUrls,
  SOH_CANVAS_HEIGHT,
} from '@/sections/valorant/tools/soh-script/renderSoHCanvas';

describe('renderSoHCanvas', () => {
  test('resolveSoHAssetUrls swaps speculative glyphs to unk.png when speculative is disabled', () => {
    expect(resolveSoHAssetUrls('aj', false)).toEqual([
      '/assets/soh-script/solid/a.png',
      '/assets/soh-script/unk.png',
    ]);
    expect(resolveSoHAssetUrls('aj', true)).toEqual([
      '/assets/soh-script/solid/a.png',
      '/assets/soh-script/solid/speculative/j.png',
    ]);
  });

  test('measureSoHGlyphs computes proportional dimensions and total strip width', () => {
    const imgA = { naturalWidth: 200, naturalHeight: 200 } as HTMLImageElement;
    const imgZero = { naturalWidth: 0, naturalHeight: 0 } as HTMLImageElement;

    const result = measureSoHGlyphs([imgA, imgZero]);
    expect(result.measures[0].effectiveWidth).toBe(20);
    expect(result.measures[0].effectiveHeight).toBe(20);
    expect(result.measures[1].effectiveWidth).toBe(10);
    expect(result.measures[1].effectiveHeight).toBe(40);
    expect(result.totalWidth).toBe(5 * 3 + 20 + 10);
  });

  test('renderSoHCanvas sizes canvas 1:1 and draws glyphs centered vertically', () => {
    const canvas = { width: 0, height: 0 } as HTMLCanvasElement;
    const drawImage = mock(() => {});
    const clearRect = mock(() => {});
    const ctx = { clearRect, drawImage } as unknown as CanvasRenderingContext2D;
    const img = { naturalWidth: 200, naturalHeight: 200 } as HTMLImageElement;

    renderSoHCanvas(canvas, ctx, [img]);

    expect(canvas.width).toBe(30);
    expect(canvas.height).toBe(SOH_CANVAS_HEIGHT);
    expect(clearRect).toHaveBeenCalledWith(0, 0, 30, 40);
    expect(drawImage).toHaveBeenCalledWith(img, 5, 10, 20, 20);
  });
});
