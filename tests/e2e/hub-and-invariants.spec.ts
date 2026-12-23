import { expect, test } from '@playwright/test';
import { assertHudGeometryAndNoOverflow, setupDeterministicNetwork } from './helpers';

const CORE_ROUTES = [
  '/',
  '/about',
  '/valorant',
  '/valorant/emails',
  '/valorant/dossiers',
  '/valorant/soh-script',
  '/valorant/versions',
  '/valorant/legal',
  '/does-not-exist-404',
];

test.describe('Hub, redirects & site-wide UI invariants', () => {
  for (const route of CORE_ROUTES) {
    test(`route ${route} renders cleanly with 0px geometry and zero overflow`, async ({ page }) => {
      const net = await setupDeterministicNetwork(page);
      await page.goto(route);
      await page.waitForLoadState('networkidle');

      await assertHudGeometryAndNoOverflow(page);
      net.assertClean();
    });
  }

  test('Home Hub enforces neutral footer, locked D&D card, and desktop-only Spotlight', async ({
    page,
  }, testInfo) => {
    const net = await setupDeterministicNetwork(page);
    await page.goto('/');

    // Neutral footer — never leak Riot Games Legal Jibber Jabber onto Hub
    await expect(page.locator('footer')).toContainText('DISTURBO.ME // HUB');
    await expect(page.locator('footer')).not.toContainText('Legal Jibber Jabber');

    // Locked D&D and NDS cards, Blog section card, repo link & AI disclaimer
    await expect(
      page.locator('[aria-disabled="true"]', { hasText: 'Dungeons & Dragons' }),
    ).toBeVisible();
    await expect(page.locator('[aria-disabled="true"]', { hasText: 'Nintendo DS' })).toBeVisible();
    await expect(page.locator('main a[href="https://blog.disturbo.me"]')).toBeVisible();
    await expect(
      page.locator('a[href="https://github.com/NotToDisturb/DisturboCorner"]').first(),
    ).toBeVisible();
    await expect(page.getByText('[NOTE // AI_ASSISTED_BUILD]')).toBeVisible();
    await expect(page.getByRole('link', { name: /READ_AI_STANCE/i })).toBeVisible();

    const spotlightHeading = page.getByText('// SPOTLIGHT · RANDOMIZED MODULES');
    if (testInfo.project.name === 'desktop') {
      await expect(page.locator('header a[href="https://blog.disturbo.me"]')).toBeVisible();
      await expect(spotlightHeading).toBeVisible();
      const rerollBtn = page.getByRole('button', { name: /REROLL/i });
      const before = await page.locator('section:has-text("// SPOTLIGHT") a').allTextContents();
      await rerollBtn.click();
      const after = await page.locator('section:has-text("// SPOTLIGHT") a').allTextContents();
      expect(after).not.toEqual(before);
    } else {
      await expect(spotlightHeading).toBeHidden();
      await page.getByRole('button', { name: /Open navigation menu/i }).click();
      await expect(
        page.locator('[role="dialog"] a[href="https://blog.disturbo.me"]'),
      ).toBeVisible();
      await page.keyboard.press('Escape');
    }

    net.assertClean();
  });

  test('About page renders avatar and neutral footer', async ({ page }) => {
    const net = await setupDeterministicNetwork(page);
    await page.goto('/about');

    const avatar = page.getByAltText('Disturbo avatar');
    await expect(avatar).toBeVisible();
    const loaded = await avatar.evaluate(
      (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
    );
    expect(loaded).toBe(true);
    await expect(page.getByRole('heading', { name: 'Stance on AI' })).toBeVisible();
    await expect(page.locator('footer')).not.toContainText('Legal Jibber Jabber');

    net.assertClean();
  });

  test('Legacy tool URLs redirect cleanly to /valorant/*', async ({ page }) => {
    await setupDeterministicNetwork(page);

    for (const [legacy, target] of [
      ['/emails', '/valorant/emails'],
      ['/dossiers', '/valorant/dossiers'],
      ['/soh-script', '/valorant/soh-script'],
      ['/versions', '/valorant/versions'],
    ] as const) {
      await page.goto(legacy);
      await expect(page).toHaveURL(new RegExp(`${target}$`));
    }
  });

  test('Unknown routes render 404 // SECTOR_NOT_FOUND with YouTube embed', async ({ page }) => {
    await setupDeterministicNetwork(page);
    await page.goto('/unknown-sector-coordinate');

    await expect(page.getByRole('heading', { name: /404 \/\/ SECTOR_NOT_FOUND/i })).toBeVisible();
    await expect(page.locator('iframe[src*="youtube.com/embed/4xf4LgvtP0g"]')).toBeVisible();
    await page.getByRole('link', { name: /RETURN_TO_INDEX/i }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test('each page shell links its own large preview picture', async ({ page, request }) => {
    for (const [shell, image] of [
      ['/index.html', 'home'],
      ['/about/index.html', 'about'],
      ['/valorant/index.html', 'valorant'],
      ['/valorant/emails/index.html', 'emails'],
      ['/valorant/dossiers/index.html', 'dossiers'],
      ['/valorant/soh-script/index.html', 'soh-script'],
      ['/valorant/versions/index.html', 'versions'],
      ['/valorant/legal/index.html', 'legal'],
      ['/404.html', 'not-found'],
    ]) {
      const html = await (await request.get(shell)).text();
      expect(html).toContain(
        `<meta property="og:image" content="https://disturbo.me/assets/og/${image}.jpg" />`,
      );
      expect(html).toContain('<meta name="twitter:card" content="summary_large_image" />');

      await page.goto(`/assets/og/${image}.jpg`);
      const size = await page
        .locator('img')
        .evaluate((img: HTMLImageElement) => [img.naturalWidth, img.naturalHeight]);
      expect(size).toEqual([1200, 600]);
    }
  });

  test('sitemap.xml and robots.txt are published', async ({ request }) => {
    const sitemap = await request.get('/sitemap.xml');
    expect(sitemap.status()).toBe(200);
    expect(await sitemap.text()).toContain('<loc>https://disturbo.me/valorant/emails/</loc>');
    const robots = await request.get('/robots.txt');
    expect(await robots.text()).toContain('Sitemap: https://disturbo.me/sitemap.xml');
  });

  test('Generated Blogger assets are published under /blog/*', async ({ request }) => {
    const stylesRes = await request.get('/blog/blog_styles.css');
    expect(stylesRes.status()).toBe(200);
    const stylesText = await stylesRes.text();
    expect(stylesText).toContain('--bg-canvas: #0a0b0e;');
    expect(stylesText).toContain('.hud-topbar');

    const hudRes = await request.get('/blog/blog_hud.js');
    expect(hudRes.status()).toBe(200);
    const hudText = await hudRes.text();
    expect(hudText).toContain('DISTURBO.ME // TOOL_INDEX');
    expect(hudText).toContain('// LINKS');
    expect(hudText).toContain('GITHUB');
  });
});
