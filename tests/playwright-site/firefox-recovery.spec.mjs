// TEMPORARY diagnostic (branch diag/firefox-recovery only, never merged). Firefox only.
// Each test is one fresh context and one full axe scan with the production WCAG tags. Before the scan it
// records page shape; after it, the duration and outcome, to test-results/metrics.jsonl.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
test.skip(({ browserName }) => browserName !== 'firefox', 'Firefox diagnostics only');

const shape = () => {
  const q = (s) => document.querySelectorAll(s).length;
  return {
    nodes: q('*'),
    svg: q('svg'),
    path: q('path'),
    use: q('use'),
    buttons: q('button'),
    hidden: q('[hidden],[aria-hidden="true"]'),
    animations: document.getAnimations().length,
    transformed: [...document.querySelectorAll('body *')].filter((e) => window.getComputedStyle(e).transform !== 'none')
      .length,
    height: document.documentElement.scrollHeight,
  };
};
const CASES = [
  ['landing-light', './', 'light'],
  ['landing-dark', './', 'dark'],
  ['explorer-light', './explorer/', 'light'],
  ['control-old-landing', './control/', 'light'],
];
for (const [name, url, theme] of CASES)
  test(`recovery: ${name}`, async ({ page, browser }, info) => {
    const rec = {
      name,
      repeat: info.repeatEachIndex,
      worker: info.workerIndex,
      firefox: browser.version(),
      env: process.env.DIAG_ENV || '',
    };
    await page.addInitScript((t) => localStorage.setItem('dx-theme', t), theme);
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('crash', () => errors.push('page crash event'));
    await page.goto(url);
    await page.waitForLoadState('load');
    if (name.startsWith('landing'))
      await expect(page.locator('html')).toHaveAttribute('data-ready', 'true', { timeout: 30_000 });
    else await page.waitForTimeout(1500);
    Object.assign(rec, await page.evaluate(shape));
    const t0 = Date.now();
    try {
      const r = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
      Object.assign(rec, { outcome: 'scanned', ms: Date.now() - t0, violations: r.violations.length });
    } catch (e) {
      Object.assign(rec, { outcome: 'error', ms: Date.now() - t0, error: String(e).split('\n')[0] });
      throw e;
    } finally {
      rec.errors = errors;
      fs.mkdirSync('test-results', { recursive: true });
      fs.appendFileSync('test-results/metrics.jsonl', JSON.stringify(rec) + '\n');
    }
    expect(rec.violations).toBe(0);
  });
