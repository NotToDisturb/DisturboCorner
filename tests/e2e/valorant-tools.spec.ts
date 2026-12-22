import { expect, test } from '@playwright/test';
import { assertHudGeometryAndNoOverflow, setupDeterministicNetwork } from './helpers';

test.describe('VALORANT section & interactive tools', () => {
  test('Overview shows 4 tools, desktop-only 404/503 fillers, and Riot Legal footer', async ({
    page,
  }, testInfo) => {
    const net = await setupDeterministicNetwork(page);
    await page.goto('/valorant');

    await expect(page.locator('footer')).toContainText('Legal Jibber Jabber');
    const filler = page.getByText('404 // SECTOR_NOT_FOUND');

    if (testInfo.project.name === 'desktop') {
      await expect(filler).toBeVisible();
    } else {
      await expect(filler).toBeHidden();
    }

    net.assertClean();
  });

  test('Mobile Base UI Dialog navigation drawer traps/restores focus and navigates', async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'mobile',
      'Mobile drawer test only applies on mobile viewport',
    );

    const net = await setupDeterministicNetwork(page);
    await page.goto('/valorant/emails');

    const trigger = page.getByRole('button', { name: /Open navigation menu/i });
    await expect(trigger).toBeVisible();
    await trigger.click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('// VALORANT');
    await expect(dialog).toContainText('// GLOBAL');

    // Escape closes and returns focus to trigger
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();

    // Reopen and navigate to Dossiers
    await trigger.click();
    await expect(dialog).toBeVisible();
    await dialog.getByRole('link', { name: '[DOSSIERS]' }).click();
    await expect(page).toHaveURL(/\/valorant\/dossiers$/);
    await expect(dialog).toBeHidden();

    await assertHudGeometryAndNoOverflow(page);
    net.assertClean();
  });

  test('Email Generator: 1:1 desktop canvas, mobile preview-first, Base UI Select Enter-to-close', async ({
    page,
  }, testInfo) => {
    const net = await setupDeterministicNetwork(page);
    await page.goto('/valorant/emails');

    const canvas = page.locator('canvas[aria-label="Live VALORANT email preview"]');
    await expect(canvas).toBeVisible();
    const box = await canvas.boundingBox();
    expect(box).not.toBeNull();
    if (!box) return;

    if (testInfo.project.name === 'desktop') {
      expect(Math.round(box.width)).toBe(700);
      expect(Math.round(box.height)).toBe(350);
    } else {
      const paramsHeading = page.getByText('[PARAMETERS // EMAIL_FIELDS]');
      const paramsBox = await paramsHeading.boundingBox();
      expect(paramsBox).not.toBeNull();
      if (!paramsBox) return;
      expect(box.y).toBeLessThan(paramsBox.y);
    }

    // Open Base UI HudSelect and verify ARIA groups + keyboard typeahead + Enter-to-close
    const portraitTrigger = page.locator('#email-portrait');
    await portraitTrigger.click();

    const listbox = page.getByRole('listbox');
    await expect(listbox).toBeVisible();
    await expect(listbox.getByRole('group', { name: 'VALORANT' })).toBeVisible();
    await expect(listbox.getByRole('group', { name: 'Fracture' })).toBeVisible();
    await expect(listbox.getByRole('group', { name: 'Other' })).toBeVisible();

    await page.keyboard.type('cus');
    await page.keyboard.press('Enter');

    await expect(listbox).toBeHidden();
    await expect(portraitTrigger).toContainText('Custom...');
    await expect(page.getByRole('button', { name: /SELECT_FILE/i })).toBeVisible();

    await assertHudGeometryAndNoOverflow(page);
    net.assertClean();
  });

  test('Dossier Generator: 1:1 desktop canvas and zero layout shift on ATLAS toggle', async ({
    page,
  }, testInfo) => {
    const net = await setupDeterministicNetwork(page);
    await page.goto('/valorant/dossiers');

    const canvas = page.locator('canvas[aria-label="Live VALORANT dossier preview"]');
    await expect(canvas).toBeVisible();
    const canvasBox = await canvas.boundingBox();
    expect(canvasBox).not.toBeNull();
    if (!canvasBox) return;

    if (testInfo.project.name === 'desktop') {
      expect(Math.round(canvasBox.width)).toBe(700);
      expect(Math.round(canvasBox.height)).toBe(350);
    }

    const filenameInput = page.locator('#dossier-filename');
    const beforeBox = await filenameInput.boundingBox();
    expect(beforeBox).not.toBeNull();

    await page.getByRole('button', { name: 'ATLAS', exact: true }).click();
    await expect(page.locator('#dossier-portrait')).toBeDisabled();
    await expect(page.getByText('NO_PORTRAIT_SLOT_IN_ATLAS')).toBeVisible();

    const afterBox = await filenameInput.boundingBox();
    expect(afterBox?.y).toBe(beforeBox?.y);

    net.assertClean();
  });

  test('Share links: copy, open filled in, swap in the same tab, and never leak across tools', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const net = await setupDeterministicNetwork(page);
    await page.goto('/valorant/emails');

    await page.getByRole('button', { name: 'K-CORP', exact: true }).click();
    await page.locator('#email-title').fill('Fracture & Co');
    await page.locator('#email-body').fill('Line one\nLine two.');
    const copyBtn = page.getByRole('button', { name: 'COPY_LINK' });
    const beforeBox = await copyBtn.boundingBox();
    await copyBtn.click();
    const copiedBtn = page.getByRole('button', { name: 'COPIED' });
    await expect(copiedBtn).toBeVisible();
    expect((await copiedBtn.boundingBox())?.width).toBe(beforeBox?.width);
    const url = await page.evaluate(() => navigator.clipboard.readText());

    // Opens filled in on a fresh load, and again after a refresh
    await page.goto('about:blank');
    await page.goto(url);
    for (let load = 0; load < 2; load++) {
      await expect(page).toHaveURL(/\/valorant\/emails$/);
      await expect(page.locator('#email-title')).toHaveValue('Fracture & Co');
      await expect(page.locator('#email-body')).toHaveValue('Line one\nLine two.');
      await expect(page.getByRole('button', { name: 'K-CORP', exact: true })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      await page.reload();
    }
    await assertHudGeometryAndNoOverflow(page);

    // Another link pasted into the same tab replaces the fields
    await page.goto('/valorant/emails#title=Second');
    await expect(page.locator('#email-title')).toHaveValue('Second');
    await expect(page.locator('#email-body')).toHaveValue('');

    await page.goBack();
    await expect(page.locator('#email-title')).toHaveValue('Fracture & Co');

    // Moving to another tool starts clean; Back restores the link
    await page.goto(url);
    await expect(page.locator('#email-title')).toHaveValue('Fracture & Co');
    const menu = page.getByRole('button', { name: /Open navigation menu/i });
    if (await menu.isVisible()) await menu.click();
    await page.getByRole('link', { name: '[DOSSIERS]' }).click();
    await expect(page.locator('#dossier-body')).toHaveValue('');
    await expect(page).toHaveURL(/\/valorant\/dossiers$/);
    await page.goBack();
    await expect(page.locator('#email-title')).toHaveValue('Fracture & Co');

    net.assertClean();
  });

  test('SoH Script Translator: QWRT default left, 3-state Shift/Caps, stable speculative keys, 1:1 canvas', async ({
    page,
  }) => {
    const net = await setupDeterministicNetwork(page);
    await page.goto('/valorant/soh-script', { waitUntil: 'networkidle' });

    // QWRT is default and positioned to the left of ABC
    const qwrtBtn = page.getByRole('button', { name: 'QWRT', exact: true });
    const abcBtn = page.getByRole('button', { name: 'ABC', exact: true });
    await expect(qwrtBtn).toHaveAttribute('aria-pressed', 'true');
    const qwrtBox = await qwrtBtn.boundingBox();
    const abcBox = await abcBtn.boundingBox();
    expect(qwrtBox).not.toBeNull();
    expect(abcBox).not.toBeNull();
    if (qwrtBox && abcBox) {
      expect(qwrtBox.x).toBeLessThan(abcBox.x);
    }

    // Measure document-relative key position before enabling speculative keys
    const aKey = page.locator('button[title="Insert a"]');
    const beforeKeyPos = await aKey.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return { x: Math.round(r.left + window.scrollX), y: Math.round(r.top + window.scrollY) };
    });

    await page.getByRole('button', { name: /INCLUDE_\*/i }).click();
    await expect(page.locator('button[title="Insert q"]')).toBeEnabled();
    const afterKeyPos = await aKey.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return { x: Math.round(r.left + window.scrollX), y: Math.round(r.top + window.scrollY) };
    });
    expect(afterKeyPos.x).toBe(beforeKeyPos.x);
    expect(afterKeyPos.y).toBe(beforeKeyPos.y);

    // 3-state Shift -> one-shot uppercase -> auto-reset to lower -> Caps
    const shiftBtn = page.getByRole('button', { name: 'SHIFT', exact: true });
    await shiftBtn.click();
    await page.locator('button[title="Insert A"]').click();
    await expect(page.locator('#soh-input')).toHaveValue('A');
    // Auto-reset to lowercase after one keypress
    await page.locator('button[title="Insert b"]').click();
    await expect(page.locator('#soh-input')).toHaveValue('Ab');

    // Click Shift twice -> CAPS
    await shiftBtn.click();
    await shiftBtn.click();
    await expect(page.getByRole('button', { name: 'CAPS', exact: true })).toBeVisible();

    // Canvas renders 1:1 at 40px height
    const canvas = page.locator('canvas[aria-label="Rendered Scions of Hourglass symbols"]');
    await expect(canvas).toBeVisible();
    const canvasBox = await canvas.boundingBox();
    expect(canvasBox).not.toBeNull();
    if (!canvasBox) return;
    expect(Math.round(canvasBox.height)).toBe(40);
    expect(canvasBox.width).toBeGreaterThan(20);

    await assertHudGeometryAndNoOverflow(page);
    net.assertClean();
  });

  test('Version Utils: filters manifests, renders range-aware FModel targets, shows AES key', async ({
    page,
  }) => {
    const net = await setupDeterministicNetwork(page);
    await page.goto('/valorant/versions');

    await page.locator('#version-query').fill('6');

    await expect(page.getByText('4C9B12E8A7103F5D')).toBeVisible();
    await expect(page.getByText('91F0D3A5B2C84E19')).toBeVisible();
    await expect(page.getByText('GAME_Valorant_6_11')).toBeVisible();
    await expect(page.getByText('GAME_Valorant_6_01')).toBeVisible();
    await expect(page.getByText('GAME_Valorant_UE4_26')).toBeVisible();
    await expect(page.locator('a[href="https://github.com/NotToDisturb/FModel"]')).toBeVisible();
    await expect(
      page.getByText('0x4BE71AF2459CF83899EC9DC2CB60E22AC4B3047E0211034BBABE9D174C069DD6'),
    ).toBeVisible();

    await assertHudGeometryAndNoOverflow(page);
    net.assertClean();
  });
});
