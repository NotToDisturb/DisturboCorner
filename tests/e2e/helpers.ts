import { expect, type Page } from '@playwright/test';

export const MOCK_MANIFESTS = [
  {
    manifest: '7A3E91C0F4D2B811',
    branch: 'release',
    version: '09.08.00.2891042',
    date: 'Oct 22 2024',
  },
  {
    manifest: '4C9B12E8A7103F5D',
    branch: 'release',
    version: '06.11.00.902410',
    date: 'Jun 06 2023',
  },
  {
    manifest: '91F0D3A5B2C84E19',
    branch: 'release',
    version: '06.05.00.854120',
    date: 'Mar 14 2023',
  },
  {
    manifest: '2E8A77C1D094F6B2',
    branch: 'pbe',
    version: '06.08.00.880112',
    date: 'Apr 14 2023',
  },
];

export const MOCK_UE_VERSIONS = {
  order: ['6.11', '6.01', '5.03', '4.04', '2.11', '2.0', '0.49', '0'],
  data: {
    '6.11': { unreal_engine: '4.27', umodel: 'valorant-ue4.27', fmodel: 'GAME_Valorant_6_11' },
    '6.01': {
      unreal_engine: '4.26',
      umodel: 'valorant-ue4.26-6.01+',
      fmodel: 'GAME_Valorant_6_01',
    },
    '5.03': { unreal_engine: '4.26', umodel: 'valorant-ue4.26', fmodel: 'GAME_Valorant_UE4_26' },
    '4.04': {
      unreal_engine: '4.25',
      umodel: 'valorant-ue4.25-4.04+',
      fmodel: 'GAME_Valorant_4_04',
    },
    '2.11': { unreal_engine: '4.25', umodel: 'valorant-ue4.25', fmodel: 'GAME_Valorant_UE4_25' },
    '2.0': { unreal_engine: '4.24', umodel: 'ue4.24', fmodel: 'GAME_UE4_24' },
    '0.49': { unreal_engine: '4.23', umodel: 'ue4.23', fmodel: 'GAME_UE4_23' },
    '0': { unreal_engine: '4.22', umodel: 'ue4.22', fmodel: 'GAME_UE4_22' },
  },
};

export async function setupDeterministicNetwork(page: Page) {
  const consoleErrors: string[] = [];
  const failedLocalRequests: string[] = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const text = msg.text();
      if (!text.includes('Failed to load resource: net::ERR_FAILED')) {
        consoleErrors.push(text);
      }
    }
  });
  page.on('pageerror', (err) => {
    consoleErrors.push(err.message);
  });
  page.on('response', (res) => {
    if (res.url().startsWith('http://127.0.0.1:4173') && res.status() >= 400) {
      failedLocalRequests.push(`${res.request().method()} ${res.url()} (HTTP ${res.status()})`);
    }
  });
  page.on('requestfailed', (req) => {
    const errorText = req.failure()?.errorText;
    if (req.url().startsWith('http://127.0.0.1:4173') && errorText !== 'net::ERR_ABORTED') {
      failedLocalRequests.push(`${req.method()} ${req.url()} (${errorText})`);
    }
  });

  // Deterministic GitHub JSON fixtures for Version Utils
  await page.route('**/NotToDisturb/VersionArchive/**/manifests.json', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', json: MOCK_MANIFESTS }),
  );
  await page.route('**/NotToDisturb/VersionUtils/**/ue_versions.json', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', json: MOCK_UE_VERSIONS }),
  );

  // Silence external analytics/ads/youtube pings during automated tests
  await page.route(
    /googletagmanager\.com|google-analytics\.com|googlesyndication\.com|doubleclick\.net|youtube\.com/,
    (route) => route.abort(),
  );

  return {
    assertClean: () => {
      expect(consoleErrors, 'Expected zero console/page errors').toEqual([]);
      expect(failedLocalRequests, 'Expected zero failed local requests').toEqual([]);
    },
  };
}

export async function assertHudGeometryAndNoOverflow(page: Page) {
  const result = await page.evaluate(() => {
    const overflow = document.documentElement.scrollWidth > window.innerWidth;
    const rounded: string[] = [];

    for (const el of Array.from(document.querySelectorAll('body *'))) {
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') continue;
      if (style.borderRadius && style.borderRadius !== '0px') {
        rounded.push(`${el.tagName}.${el.className}: ${style.borderRadius}`);
      }
    }

    return {
      overflow,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      rounded,
    };
  });

  expect(
    result.overflow,
    `Horizontal overflow detected (${result.scrollWidth} > ${result.innerWidth})`,
  ).toBe(false);
  expect(result.rounded, 'Expected zero border-radius > 0px').toEqual([]);
}
