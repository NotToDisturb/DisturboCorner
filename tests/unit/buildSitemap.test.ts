import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROUTE_MANIFEST, SITE_URL } from '@/sections/registry';
import { buildSitemap } from '../../scripts/buildSitemap';

describe('scripts/buildSitemap', () => {
  const locs = [...buildSitemap(ROUTE_MANIFEST).matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);

  test('lists every real page once with its final trailing-slash URL', () => {
    expect(locs).toEqual([
      'https://disturbo.me/',
      'https://disturbo.me/about/',
      'https://disturbo.me/valorant/',
      'https://disturbo.me/valorant/emails/',
      'https://disturbo.me/valorant/dossiers/',
      'https://disturbo.me/valorant/soh-script/',
      'https://disturbo.me/valorant/versions/',
      'https://disturbo.me/valorant/legal/',
    ]);
  });

  test('leaves out the 4 legacy redirects', () => {
    expect(ROUTE_MANIFEST.filter((r) => r.legacyRedirect).map((r) => r.path)).toEqual([
      '/emails',
      '/dossiers',
      '/soh-script',
      '/versions',
    ]);
  });

  test('robots.txt points crawlers at the sitemap', () => {
    const robots = readFileSync(join(import.meta.dir, '..', '..', 'public', 'robots.txt'), 'utf8');
    expect(robots).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
  });
});
