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
