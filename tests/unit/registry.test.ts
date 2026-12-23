import { describe, expect, test } from 'bun:test';
import {
  BLOG_URL,
  GLOBAL_NAV_LINKS,
  OG_IMAGES,
  ROUTE_MANIFEST,
  SECTIONS,
  SITE_BRAND_FULL,
  SITE_BRAND_SHORT,
  SITE_REPO_URL,
  SITE_URL,
  SOCIAL_LINKS,
  SPOTLIGHT_TOOLS,
} from '@/sections/registry';
import { VALORANT_TOOLS } from '@/sections/valorant/data/valorantData';

describe('sections/registry', () => {
  test('SECTIONS defines unique ids with valid statuses', () => {
    expect(SECTIONS.length).toBe(4);
    const ids = new Set(SECTIONS.map((s) => s.id));
    expect(ids.size).toBe(SECTIONS.length);
    expect(SECTIONS.some((s) => s.status === 'live')).toBe(true);
    expect(SECTIONS.some((s) => s.status === 'queued')).toBe(true);
    expect(SECTIONS.some((s) => s.status === 'external')).toBe(true);
    expect(SECTIONS.map((s) => s.id)).toEqual(['01', '02', '03', '04']);
    expect(SECTIONS.map((s) => s.tag)).toEqual(['[VALORANT]', '[NDS]', '[D&D]', '[BLOG]']);
    expect(SECTIONS.some((s) => s.tag === '[NDS]' && s.status === 'queued')).toBe(true);
    expect(SITE_URL).toBe('https://disturbo.me');
    expect(SITE_BRAND_SHORT).toBe('DISTURBO.ME');
    expect(SITE_BRAND_FULL).toBe('DISTURBO.ME // TOOL_INDEX');
    expect(SITE_REPO_URL).toBe('https://github.com/NotToDisturb/DisturboCorner');
    expect(BLOG_URL).toBe('https://blog.disturbo.me');
    expect(GLOBAL_NAV_LINKS.map((link) => link.label)).toEqual(['[INDEX]', '[BLOG]', '[ABOUT]']);
  });

  test('SPOTLIGHT_TOOLS only contains live internal tool routes', () => {
    expect(SPOTLIGHT_TOOLS.length).toBeGreaterThanOrEqual(2);
    const nonLivePaths = new Set(SECTIONS.filter((s) => s.status !== 'live').map((s) => s.path));
    for (const tool of SPOTLIGHT_TOOLS) {
      expect(tool.path.startsWith('/')).toBe(true);
      expect(nonLivePaths.has(tool.path)).toBe(false);
    }
  });

  test('ROUTE_MANIFEST includes hub, all live tools, legal, and the 4 legacy tool redirects', () => {
    const paths = new Set(ROUTE_MANIFEST.map((r) => r.path));
    const required = [
      '/',
      '/about',
      '/valorant',
      '/valorant/legal',
      '/emails',
      '/dossiers',
      '/soh-script',
      '/versions',
      ...VALORANT_TOOLS.map((t) => t.path),
    ];

    for (const route of required) {
      expect(paths.has(route)).toBe(true);
    }
  });

  test('every real page has its own link preview card', () => {
    const pageImages = ROUTE_MANIFEST.filter((r) => !r.legacyRedirect).map((r) => r.ogImage);
    expect(new Set([...pageImages, 'not-found'])).toEqual(new Set(OG_IMAGES));
    expect(new Set(pageImages).size).toBe(pageImages.length);
  });

  test('SOCIAL_LINKS all point to external HTTPS URLs', () => {
    expect(SOCIAL_LINKS.length).toBeGreaterThanOrEqual(3);
    for (const link of SOCIAL_LINKS) {
      expect(link.href.startsWith('https://')).toBe(true);
    }
  });
});
