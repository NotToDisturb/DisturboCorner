import { type RouteMetaEntry, SITE_URL } from '../src/sections/registry';

/** Lists every real page with the trailing slash GitHub Pages redirects to; skips legacy redirects. */
export function buildSitemap(routes: readonly RouteMetaEntry[]): string {
  const urls = routes
    .filter((route) => !route.legacyRedirect)
    .map((route) => `  <url><loc>${SITE_URL}${route.path.replace(/\/*$/, '/')}</loc></url>`);

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
}
