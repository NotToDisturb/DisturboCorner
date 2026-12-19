import { getSoHSymbolInfo } from '@/sections/valorant/data/valorantData';

export const SOH_MAX_ASSET_HEIGHT = 400;
export const SOH_SYMBOL_GAP = 5;
export const SOH_CANVAS_HEIGHT = 40;

export interface MeasuredSoHGlyph {
  img: HTMLImageElement;
  effectiveWidth: number;
  effectiveHeight: number;
}

export function resolveSoHAssetUrls(text: string, includeSpeculative: boolean): string[] {
  return Array.from(text).map((ch) => {
    const info = getSoHSymbolInfo(ch);
    if (info.speculative && !includeSpeculative) {
      return '/assets/soh-script/unk.png';
    }
    return info.src;
  });
}

export function measureSoHGlyphs(images: HTMLImageElement[]): {
  measures: MeasuredSoHGlyph[];
  totalWidth: number;
} {
  const measures = images.map((img) => {
    const naturalW = img.naturalWidth || 100;
    const naturalH = img.naturalHeight || SOH_MAX_ASSET_HEIGHT;
    const sizeRatio = naturalW / naturalH;
    const heightRatio = naturalH / SOH_MAX_ASSET_HEIGHT;
    const effectiveHeight = SOH_CANVAS_HEIGHT * heightRatio;
    const effectiveWidth = effectiveHeight * sizeRatio;
    return { img, effectiveWidth, effectiveHeight };
  });

  const totalWidth =
    SOH_SYMBOL_GAP * (measures.length + 1) +
    measures.reduce((sum, item) => sum + item.effectiveWidth, 0);

  return { measures, totalWidth };
}

export function renderSoHCanvas(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  images: HTMLImageElement[],
): void {
  const { measures, totalWidth } = measureSoHGlyphs(images);

  canvas.width = Math.max(1, Math.ceil(totalWidth));
  canvas.height = SOH_CANVAS_HEIGHT;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  let x = SOH_SYMBOL_GAP;
  for (const item of measures) {
    const y = (SOH_CANVAS_HEIGHT - item.effectiveHeight) / 2;
    ctx.drawImage(item.img, x, y, item.effectiveWidth, item.effectiveHeight);
    x += item.effectiveWidth + SOH_SYMBOL_GAP;
  }
}
