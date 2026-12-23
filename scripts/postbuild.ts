import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { type OgImage, ROUTE_MANIFEST, SITE_URL } from '../src/sections/registry';
import { writeBlogAssets } from './blog/buildBlogAssets';
import { buildSitemap } from './buildSitemap';

const DIST_DIR = join(import.meta.dir, '..', 'dist');
const templateHtml = await Bun.file(join(DIST_DIR, 'index.html')).text();

function escapeAttr(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
}

function injectRouteMeta(
  html: string,
  title: string,
  description: string,
  ogImage: OgImage,
): string {
  const safeTitle = escapeAttr(title);
  const safeDesc = escapeAttr(description);

  return html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${safeDesc}" />`,
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${safeTitle}" />`,
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${safeDesc}" />`,
    )
    .replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image" content="${SITE_URL}/assets/og/${ogImage}.jpg" />`,
    );
}

for (const route of ROUTE_MANIFEST) {
  const html = injectRouteMeta(templateHtml, route.title, route.description, route.ogImage);
  if (route.path === '/') {
    await Bun.write(join(DIST_DIR, 'index.html'), html);
    continue;
  }

  const trimmed = route.path.replace(/^\/+|\/+$/g, '');
  const outDir = join(DIST_DIR, trimmed);
  await mkdir(outDir, { recursive: true });
  await Bun.write(join(outDir, 'index.html'), html);
}

// SPA 404 fallback for unknown deep links on GitHub Pages
const notFoundHtml = injectRouteMeta(
  templateHtml,
  '404 // SECTOR_NOT_FOUND // DISTURBO.ME',
  'The requested coordinate does not exist on disturbo.me.',
  'not-found',
);
await Bun.write(join(DIST_DIR, '404.html'), notFoundHtml);

await Bun.write(join(DIST_DIR, 'sitemap.xml'), buildSitemap(ROUTE_MANIFEST));

// Generate Blogger assets (dist/blog/blog_styles.css, dist/blog/blog_hud.js)
const blogAssets = await writeBlogAssets(join(DIST_DIR, 'blog'));

console.log(
  `[postbuild] Generated ${ROUTE_MANIFEST.length} route shells + dist/404.html + dist/sitemap.xml + ${blogAssets.length} blog assets in ${DIST_DIR}`,
);
