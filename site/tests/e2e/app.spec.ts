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
