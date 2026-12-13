// TEMPORARY diagnostic matrix for the Firefox crash in the landing page accessibility scan
// (runs 49041532816 and 49074685931). Firefox only. Removed again before the final validation.
// It reports where the crash happens. It does not replace the landing page accessibility tests.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
test.skip(({ browserName }) => browserName !== 'firefox', 'Firefox diagnostics only');

const open = async (browser, theme, motion = 'reduce') => {
  const context = await browser.newContext({ baseURL: 'http://127.0.0.1:4301/icons/', reducedMotion: motion });
  await context.addInitScript((t) => localStorage.setItem('dx-theme', t), theme);
  const page = await context.newPage();
  await page.goto('./');
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true', { timeout: 30_000 });
  await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
  return { context, page };
};
const scan = async (page) => (await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()).violations;

for (const theme of ['light', 'dark'])
  for (const motion of ['reduce', 'no-preference'])
    test(`diag: ${theme}, motion ${motion}, own context`, async ({ browser }) => {
      const { context, page } = await open(browser, theme, motion);
      expect(await scan(page)).toEqual([]);
      await context.close();
    });

for (const order of [
  ['light', 'dark'],
  ['dark', 'light'],
])
  test(`diag: ${order.join(' then ')}, separate contexts`, async ({ browser }) => {
    for (const theme of order) {
      const { context, page } = await open(browser, theme);
      expect(await scan(page), theme).toEqual([]);
      await context.close();
    }
  });

for (const order of [
  ['light', 'dark'],
  ['dark', 'light'],
])
  test(`diag: ${order.join(' then ')}, one page (original sequence)`, async ({ browser }) => {
    const context = await browser.newContext({ baseURL: 'http://127.0.0.1:4301/icons/', reducedMotion: 'reduce' });
    const page = await context.newPage();
    for (const theme of order) {
      await page.addInitScript((t) => localStorage.setItem('dx-theme', t), theme);
      await page.goto('./');
      await expect(page.locator('html')).toHaveAttribute('data-ready', 'true', { timeout: 30_000 });
      const actual = await page.locator('html').getAttribute('data-theme');
      test.info().annotations.push({ type: 'theme', description: `asked ${theme}, got ${actual}` });
      expect(await scan(page), theme).toEqual([]);
    }
    await context.close();
  });

test('diag: one page, same theme scanned twice', async ({ browser }) => {
  const { context, page } = await open(browser, 'light');
  expect(await scan(page)).toEqual([]);
  await page.goto('./');
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true', { timeout: 30_000 });
  expect(await scan(page)).toEqual([]);
  await context.close();
});
