// TEMPORARY diagnostic matrix for the Firefox crash in the landing page accessibility scan
// (runs 49041532816, 49074685931, 49085957440, 49087282645). Firefox only. Removed again before the final validation.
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
// Round 2: page reuse and shared memory are ruled out. Each case runs three times in a fresh context,
// because the crash is intermittent. A section that never crashes alone, or a rule set that never crashes,
// narrows the cause.
const SECTIONS = [
  'header.topbar',
  'section.discovery',
  '#collections',
  '#studio',
  '#inspector',
  '#core',
  '#developers',
  '#about',
  'footer.foot',
];
const RUNS = [1, 2, 3];
const run = async (browser, build) => {
  const { context, page } = await open(browser, 'light');
  const r = await build(new AxeBuilder({ page }).withTags(AXE_TAGS)).analyze();
  await context.close();
  return r.violations;
};
for (const sel of SECTIONS)
  for (const n of RUNS)
    test(`diag2: only ${sel}, run ${n}`, async ({ browser }) => {
      expect(await run(browser, (a) => a.include(sel))).toEqual([]);
    });
for (const n of RUNS) {
  test(`diag2: whole page without color-contrast, run ${n}`, async ({ browser }) => {
    expect(await run(browser, (a) => a.disableRules(['color-contrast']))).toEqual([]);
  });
  test(`diag2: whole page, color-contrast only, run ${n}`, async ({ browser }) => {
    expect(await run(browser, (a) => a.withRules(['color-contrast']))).toEqual([]);
  });
  test(`diag2: whole page, all rules, run ${n}`, async ({ browser }) => {
    expect(await run(browser, (a) => a)).toEqual([]);
  });
}
