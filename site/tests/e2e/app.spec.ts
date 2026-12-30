import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const TOOL_SLUGS = [
  'daily-word',
  'sudoku',
  '2048',
  'tic-tac-toe',
  'connect-four',
  'typing-test',
  'trivia',
  'riddles',
  'twenty-questions',
  'story-dice',
  'characters',
] as const;

const AI_SLUGS = new Set<string>(['story-dice', 'characters']);

const ALL_ROUTES = ['/play/', ...TOOL_SLUGS.map((slug) => `/play/${slug}/`), '/play/privacy/'] as const;

async function expectNoSeriousViolations(page: Page): Promise<void> {
  const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  const severe = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(severe.map((v) => `${v.impact} ${v.id}: ${v.nodes.length}`)).toEqual([]);
}

async function expectThemeColor(page: Page, color: string): Promise<void> {
  await expect.poll(async () => {
    const contents = await page.locator('meta[name="theme-color"]').evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute('content')),
    );
    return contents.length === 1 && contents.every((content) => content === color);
  }).toBe(true);
}

function trackErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(err.message));
  return errors;
}

function extractJsonLdTypes(raw: string): string[] {
  const parsed = JSON.parse(raw) as { '@type'?: string; '@graph'?: { '@type'?: string }[] };
  if (Array.isArray(parsed['@graph'])) {
    return parsed['@graph'].map((n) => n['@type']).filter((t): t is string => Boolean(t));
  }
  return parsed['@type'] ? [parsed['@type']] : [];
}

for (const route of ALL_ROUTES) {
  test(`smoke: ${route} loads cleanly and passes axe`, async ({ page }) => {
    const errors = trackErrors(page);
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://oriz.in${route}`);

    const slug = route.replace(/^\/play\//, '').replace(/\/$/, '');
    if (TOOL_SLUGS.includes(slug as (typeof TOOL_SLUGS)[number])) {
      const scripts = await page.locator('script[type="application/ld+json"]').allTextContents();
      const types = scripts.flatMap(extractJsonLdTypes);
      expect(types).toEqual(expect.arrayContaining(['WebApplication', 'HowTo', 'FAQPage', 'BreadcrumbList']));
    }
    if (AI_SLUGS.has(slug)) {
      await expect(page.locator('ins.adsbygoogle')).toHaveCount(0);
    }

    await expectNoSeriousViolations(page);
    expect(errors).toEqual([]);
  });
}

for (const route of [...ALL_ROUTES, '/play/does-not-exist/']) {
  test(`theme: ${route} starts light on a dark system without saving a preference`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.addInitScript(() => {
      const writes: string[] = [];
      Object.assign(window, { __themeWrites: writes });
      const set = Storage.prototype.setItem;
      const remove = Storage.prototype.removeItem;
      Storage.prototype.setItem = function (key, value) {
        if (key === 'theme') writes.push(`set:${value}`);
        return set.call(this, key, value);
      };
      Storage.prototype.removeItem = function (key) {
        if (key === 'theme') writes.push('remove');
        return remove.call(this, key);
      };
    });
    await page.goto(route);
    await expect(page.locator('html')).not.toHaveClass(/\bdark\b/);
    await expect(page.locator('html')).toHaveCSS('color-scheme', 'light');
    await expectThemeColor(page, '#f7f5f0');
    await page.emulateMedia({ colorScheme: 'light' });
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(page.locator('html')).toHaveCSS('color-scheme', 'light');
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBeNull();
    expect(await page.evaluate(() => (window as Window & { __themeWrites: string[] }).__themeWrites)).toEqual([]);
  });
}

for (const [choice, dark] of [['light', false], ['dark', true], ['system', true], ['invalid', false]] as const) {
  test(`theme: saved ${choice} is respected on a dark system`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.addInitScript((value) => localStorage.setItem('theme', value), choice);
    await page.goto('/play/sudoku/');
    await expect(page.locator('html')).toHaveCSS('color-scheme', dark ? 'dark' : 'light');
    await expectThemeColor(page, dark ? '#111820' : '#f7f5f0');
  });
}

for (const choice of ['light', 'dark', 'system'] as const) {
  test(`theme: saved ${choice} keeps one synchronized theme-color through hydration and reload`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.addInitScript((value) => {
      localStorage.setItem('theme', value);
      const failures: string[] = [];
      Object.assign(window, { __themeMetaFailures: failures });
      new MutationObserver(() => {
        const metas = [...document.querySelectorAll('meta[name="theme-color"]')];
        const scheme = document.documentElement?.style.colorScheme;
        if (metas.length > 1) failures.push(`duplicate: ${metas.length}`);
        if (metas.length && (scheme === 'light' || scheme === 'dark')) {
          const expected = scheme === 'dark' ? '#111820' : '#f7f5f0';
          if (metas.some((meta) => meta.getAttribute('content') !== expected)) failures.push('stale color');
        }
      }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['content'] });
    }, choice);
    const expected = choice === 'light' ? '#f7f5f0' : '#111820';
    for (const reload of [false, true]) {
      if (reload) await page.reload();
      else await page.goto('/play/sudoku/');
      await expect(page.locator(`[data-theme-choice="${choice}"]`)).toHaveAttribute('aria-pressed', 'true');
      await expectThemeColor(page, expected);
      expect(await page.evaluate(() => (window as Window & { __themeMetaFailures: string[] }).__themeMetaFailures)).toEqual([]);
    }
    if (choice === 'system') {
      await page.emulateMedia({ colorScheme: 'light' });
      await expectThemeColor(page, '#f7f5f0');
      await page.emulateMedia({ colorScheme: 'dark' });
      await expectThemeColor(page, '#111820');
      expect(await page.evaluate(() => (window as Window & { __themeMetaFailures: string[] }).__themeMetaFailures)).toEqual([]);
    }
  });
}

for (const [choice, dark] of [[null, false], ['dark', true], ['system', true], ['invalid', false]] as const) {
  test(`theme: ${choice ?? 'missing'} preference is applied before hydration`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.route('**/*', (route) => route.request().resourceType() === 'script' ? route.abort() : route.continue());
    if (choice !== null) await page.addInitScript((value) => localStorage.setItem('theme', value), choice);
    await page.goto('/play/sudoku/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveCSS('color-scheme', dark ? 'dark' : 'light');
    await expectThemeColor(page, dark ? '#111820' : '#f7f5f0');
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe(choice);
  });
}

test('theme: unavailable storage falls back to light', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get: () => { throw new Error('Storage unavailable'); } });
  });
  await page.goto('/play/');
  await expect(page.locator('html')).not.toHaveClass(/\bdark\b/);
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'light');
});

for (const [choice, color] of [['Light', 'light'], ['Dark', 'dark']] as const) {
  test(`theme: selecting ${choice} persists across pages`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: choice === 'Light' ? 'dark' : 'light' });
    await page.goto('/play/');
    await page.locator('summary[aria-label="Theme"]').click();
    await page.getByRole('button', { name: choice, exact: true }).click();
    await expect.poll(() => page.evaluate(() => localStorage.getItem('theme'))).toBe(color);
    await page.goto('/play/sudoku/');
    await expect(page.locator('html')).toHaveCSS('color-scheme', color);
    await expectThemeColor(page, color === 'dark' ? '#111820' : '#f7f5f0');
  });
}

test('theme: selecting system persists and follows system changes across pages', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/play/');
  await page.locator('summary[aria-label="Theme"]').click();
  await page.getByRole('button', { name: 'System', exact: true }).click();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('theme'))).toBe('system');
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'light');
  await page.goto('/play/sudoku/');
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'light');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
  expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('system');
});

for (const route of ['/play/', '/play/sudoku/'] as const) {
  test(`shell: ${route} uses the kit header, sidebar, cards and footer`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(route);
    const header = page.locator('header[data-oriz-header]');
    await expect(header).toHaveCount(1);
    expect(await header.innerHTML()).not.toContain('rounded-full');
    await expect(header.locator('[data-oriz-logo]')).toHaveText('O');
    await expect(header.getByRole('button', { name: 'Search' })).toBeVisible();
    for (const old of ['Blog', 'Data', 'Cards', 'Help']) {
      await expect(header.getByRole('link', { name: old, exact: true })).toHaveCount(0);
    }
    const sidebar = page.getByRole('navigation', { name: 'Games', exact: true });
    await expect(sidebar).toBeVisible();
    for (const group of ['Word & Quiz', 'Board & Puzzles', 'Story & AI']) {
      await expect(sidebar.locator('[data-oriz-sidebar-heading]', { hasText: group })).toHaveCount(1);
    }
    await expect(sidebar.getByRole('link', { name: 'Sudoku', exact: true })).toHaveAttribute(
      'href',
      '/play/sudoku/',
    );
    await expect(page.getByRole('button', { name: /collapse|fold|toggle sidebar/i })).toHaveCount(0);
    const footer = page.locator('footer').last();
    await expect(footer).toContainText(`© ${new Date().getFullYear()} Oriz by Chirag Singhal. Open source under`);
    await expect(footer.getByRole('link', { name: 'MIT', exact: true })).toHaveAttribute(
      'href',
      'https://github.com/chirag127/oriz-play',
    );
    await expect(footer.getByRole('link', { name: 'Cookies', exact: true })).toHaveCount(1);
  });
}

test('shell: home game cards are kit link cards with a badge', async ({ page }) => {
  await page.goto('/play/');
  const cards = page.locator('main a:has([data-oriz-card-badge])');
  await expect(cards).toHaveCount(TOOL_SLUGS.length);
  await expect(page.locator('a[href="/play/sudoku/"] [data-oriz-card-badge]').first()).toHaveText('Logic');
});

test('shell: current game is marked in the sidebar', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/play/sudoku/');
  const sidebar = page.getByRole('navigation', { name: 'Games', exact: true });
  await expect(sidebar.getByRole('link', { name: 'Sudoku', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
});

test('smoke: unknown route renders 404 cleanly', async ({ page }) => {
  const errors = trackErrors(page);
  const response = await page.goto('/play/does-not-exist/');
  expect(response?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('Page not found');
  await expectNoSeriousViolations(page);
  expect(errors.filter((e) => !e.includes('404'))).toEqual([]);
});

test('interactive: tic-tac-toe computer responds to player move', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/play/tic-tac-toe/');
  await page.getByRole('button', { name: 'Row 1 column 1, empty' }).click();
  await expect(page.getByRole('button', { name: 'Row 1 column 1, X' })).toBeVisible();
  await expect(page.locator('[aria-label$=", O"]')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('interactive: daily-word submits a 5-letter guess via on-screen keyboard', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/play/daily-word/');
  for (const ch of ['C', 'R', 'A', 'N', 'E']) {
    await page.getByRole('button', { name: ch, exact: true }).click();
  }
  await page.getByRole('button', { name: 'Enter guess' }).click();
  await expect(page.getByText('1/6')).toBeVisible();
  expect(errors).toEqual([]);
});

test('interactive: story-dice rolls and opens AI consent dialog on first AI click', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/play/story-dice/');
  await page.getByRole('button', { name: 'Roll' }).click();
  await page.getByRole('button', { name: 'AI assist: draft an opening' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'No thanks' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('interactive: characters editor creates a custom character locally', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/play/characters/');
  await page.getByRole('button', { name: 'New character' }).click();
  await page.getByLabel('Name').fill('Captain Kestrel');
  await page.getByLabel('One-line concept').fill('Skyship navigator who maps cloud islands');
  await page.getByRole('button', { name: 'Save character' }).click();
  await expect(page.getByRole('heading', { name: /Chat with Captain Kestrel/ })).toBeVisible();
  expect(errors).toEqual([]);
});
