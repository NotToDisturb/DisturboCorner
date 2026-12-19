import { describe, expect, test } from 'bun:test';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import {
  DOSSIER_PORTRAIT_MAP,
  DOSSIER_TEMPLATES,
  EMAIL_PORTRAIT_MAP,
  EMAIL_TEMPLATES,
  getAllSoHAssetUrls,
  getSoHSymbolInfo,
  SOH_HOLLOW_KNOWN,
  SOH_HOLLOW_SPECULATIVE,
  SOH_SOLID_KNOWN,
  SOH_SOLID_SPECULATIVE,
} from '@/sections/valorant/data/valorantData';

const PUBLIC_DIR = join(import.meta.dir, '..', '..', 'public');

describe('SoH Script symbol mappings', () => {
  test('maps uppercase letters to hollow glyphs and lowercase letters to solid glyphs', () => {
    expect(getSoHSymbolInfo('A')).toEqual({
      src: '/assets/soh-script/hollow/a.png',
      speculative: false,
      style: 'hollow',
    });
    expect(getSoHSymbolInfo('a')).toEqual({
      src: '/assets/soh-script/solid/a.png',
      speculative: false,
      style: 'solid',
    });
    expect(getSoHSymbolInfo('D')).toEqual({
      src: '/assets/soh-script/hollow/speculative/d.png',
      speculative: true,
      style: 'hollow',
    });
    expect(getSoHSymbolInfo('d')).toEqual({
      src: '/assets/soh-script/solid/d.png',
      speculative: false,
      style: 'solid',
    });
    expect(getSoHSymbolInfo('j')).toEqual({
      src: '/assets/soh-script/solid/speculative/j.png',
      speculative: true,
      style: 'solid',
    });
  });

  test('covers all 26 letters with disjoint known and speculative sets for both cases', () => {
    expect(SOH_HOLLOW_KNOWN.size + SOH_HOLLOW_SPECULATIVE.size).toBe(26);
    expect(SOH_SOLID_KNOWN.size + SOH_SOLID_SPECULATIVE.size).toBe(26);

    for (const ch of SOH_HOLLOW_KNOWN) {
      expect(SOH_HOLLOW_SPECULATIVE.has(ch)).toBe(false);
    }
    for (const ch of SOH_SOLID_KNOWN) {
      expect(SOH_SOLID_SPECULATIVE.has(ch)).toBe(false);
    }
  });

  test('handles space and unknown characters cleanly', () => {
    expect(getSoHSymbolInfo(' ').src).toBe('/assets/soh-script/space.png');
    expect(getSoHSymbolInfo('!').src).toBe('/assets/soh-script/unk.png');
    expect(getSoHSymbolInfo('7').src).toBe('/assets/soh-script/unk.png');
  });
});

describe('VALORANT static assets integrity', () => {
  test('every template, portrait, SoH glyph, and DINNext WOFF2 font exists under public/', () => {
    const allAssetPaths = [
      ...Object.values(EMAIL_TEMPLATES).map((t) => t.src),
      ...Object.values(DOSSIER_TEMPLATES).map((t) => t.src),
      ...Object.values(EMAIL_PORTRAIT_MAP),
      ...Object.values(DOSSIER_PORTRAIT_MAP),
      ...getAllSoHAssetUrls(),
      '/fonts/DINNextCYR-Light.woff2',
      '/fonts/DINNextCYR-Regular.woff2',
      '/fonts/DINNextCYR-Medium.woff2',
      '/fonts/DINNextCYR-Bold.woff2',
    ];

    const missing = allAssetPaths.filter(
      (assetUrl) => !existsSync(join(PUBLIC_DIR, assetUrl.replace(/^\/+/, ''))),
    );
    expect(missing).toEqual([]);
  });
});
