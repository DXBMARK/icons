import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const E = 'http://localhost:4301/';
// On phone widths the filters live in a drawer: open it the way a visitor would, then close it with Escape so the
// grid is not behind the backdrop.
const filters = async (page, fn) => {
  const open = page.locator('#filters-open');
  const drawer = await open.isVisible();
  if (drawer) {
    await open.click();
    await expect(open).toHaveAttribute('aria-expanded', 'true');
  }
  await fn();
  if (drawer) {
    await page.keyboard.press('Escape');
    await expect(open).toHaveAttribute('aria-expanded', 'false');
  }
};
test('explorer loads the full catalogue', async ({ page }) => {
  await page.goto(E);
  await expect(page.locator('#count')).toHaveText(/^6,952 icons shown/);
});
test('explorer visual: duotone collection', async ({ page }) => {
  await page.goto(E);
  await filters(page, () => page.getByRole('radio', { name: 'Premium Duotone' }).click());
  await expect(page.locator('#count')).toHaveText(/^5,155/);
  await page.mouse.move(0, 0);
  await expect(page.locator('#viewport')).toHaveScreenshot('duotone-grid.png', { maxDiffPixelRatio: 0.001 });
});
test('explorer visual: dark background', async ({ page }) => {
  await page.goto(E);
  await expect(page.locator('#count')).toHaveText(/icons shown/);
  await filters(page, () => page.getByRole('radio', { name: 'Dark' }).click());
  await page.mouse.move(0, 0);
  await expect(page.locator('#viewport')).toHaveScreenshot('dark-grid.png', { maxDiffPixelRatio: 0.001 });
});
test('keyboard: arrows, Enter, Escape', async ({ page }) => {
  await page.goto(E);
  await expect(page.locator('#count')).toHaveText(/icons shown/);
  await page.locator('.cell').first().focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
});
test('axe: no WCAG 2.1 AA violations, contrast included', async ({ page }) => {
  await page.goto(E);
  await expect(page.locator('#count')).toHaveText(/icons shown/);
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(r.violations).toEqual([]);
});
test('storybook: every story renders', async ({ page }) => {
  test.setTimeout(300_000);
  await page.goto('http://localhost:4302/index.json');
  const idx = await (await page.request.get('http://localhost:4302/index.json')).json();
  for (const id of Object.keys(idx.entries).filter((k) => idx.entries[k].type === 'story')) {
    await page.goto(`http://localhost:4302/iframe.html?id=${id}&viewMode=story`);
    await expect(page.locator('#storybook-root svg, #storybook-root table, #storybook-root pre').first()).toBeVisible();
    await expect(page.locator('#storybook-root')).toHaveScreenshot(`story-${id}.png`, { maxDiffPixelRatio: 0.001 });
  }
});
