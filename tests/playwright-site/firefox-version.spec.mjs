// TEMPORARY diagnostic, round 4 (diag/firefox-recovery only). Firefox only. Tests the upstream lead:
// Playwright 1.65 regression where reading element.ariaLabelledByElements crashes the Firefox content
// process (microsoft/playwright#43967, Mozilla bug 2090055; last good 1.64.1). axe-core 4.14.1 reads that
// property for every aria-labelledby. Run under Playwright 1.65.2 (control), 1.64.1 and 1.66.0.
// Variants change only the test's own copy of the page, never the site.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
test.skip(({ browserName }) => browserName !== 'firefox', 'Firefox diagnostics only');

const VARIANTS = {
  'full page, as shipped': null,
  'without aria-labelledby on the hero only': 'section.discovery[aria-labelledby]',
  'without every aria-labelledby': '[aria-labelledby]',
};
for (const theme of ['light', 'dark'])
  for (const [name, sel] of Object.entries(VARIANTS))
    for (const n of [1, 2, 3, 4, 5])
      test(`v4 ${theme}: ${name}, run ${n}`, async ({ page }) => {
        await page.addInitScript((t) => localStorage.setItem('dx-theme', t), theme);
        await page.goto('./');
        await expect(page.locator('html')).toHaveAttribute('data-ready', 'true', { timeout: 30_000 });
        const changed = sel
          ? await page.evaluate((s) => {
              const els = [...document.querySelectorAll(s)];
              for (const e of els) e.removeAttribute('aria-labelledby');
              return els.length;
            }, sel)
          : 0;
        const rec = { pw: process.env.PW_VERSION, theme, name, n, changed };
        try {
          const r = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
          rec.outcome = 'scanned';
          rec.violations = r.violations.map((v) => v.id);
        } catch (e) {
          rec.outcome = String(e.message).split('\n')[0].slice(0, 160);
        }
        fs.appendFileSync('test-results/version.jsonl', JSON.stringify(rec) + '\n');
        expect(rec.outcome).toBe('scanned');
      });
