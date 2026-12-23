import { join } from 'node:path';
import { type Browser, chromium, type Page } from '@playwright/test';
import { createServer } from 'vite';
import type { BlogCard } from '../blog/blogCards';

const ROOT_DIR = join(import.meta.dir, '..', '..');

export type OpenCards = (blogCards?: BlogCard[]) => Promise<Page>;

async function openCards(browser: Browser, url: string, blogCards: BlogCard[]): Promise<Page> {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.addInitScript((cards) => {
    window.__BLOG_CARDS__ = cards;
  }, blogCards);
  await page.goto(url);
  await page.locator('#home').waitFor();
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
  return page;
}

/** Serves scripts/og/cards.tsx through Vite and lets `use` open it in headless Chromium. */
export async function withCardBrowser(use: (open: OpenCards) => Promise<void>): Promise<void> {
  const server = await createServer({
    root: ROOT_DIR,
    logLevel: 'error',
    server: { host: '127.0.0.1', port: 4180 },
  });
  try {
    await server.listen();
    const browser = await chromium.launch();
    try {
      const url = `${server.resolvedUrls?.local[0]}scripts/og/index.html`;
      await use((blogCards = []) => openCards(browser, url, blogCards));
    } finally {
      await browser.close();
    }
  } finally {
    await server.close();
  }
}

/** Saves one card under dist/, at the same path the site serves it from. */
export async function saveCard(page: Page, id: string, path: string): Promise<void> {
  await page
    .locator(`#${id}`)
    .screenshot({ path: join(ROOT_DIR, 'dist', path), type: 'jpeg', quality: 90 });
}
