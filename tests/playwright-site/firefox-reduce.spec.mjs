// TEMPORARY diagnostic, round 3 (diag/firefox-recovery only). Firefox only. Reduction by removal: each case
// opens the landing page in a fresh context, removes one part of the DOM, then runs the full production
// scan. A part whose removal stops every crash is the trigger. Three runs per case (the crash is intermittent).
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
test.skip(({ browserName }) => browserName !== 'firefox', 'Firefox diagnostics only');

const REMOVALS = {
  'nothing removed': [],
  'icon fields': ['.icon-field'],
  'hero (discovery)': ['section.discovery'],
  collections: ['#collections'],
  'library + inspector': ['#studio'],
  'inspector only': ['#inspector'],
  'core band': ['.core-band', '#core'],
  'developer band': ['.developer-band', '#developers'],
  'final + footer': ['#about', 'footer.foot'],
  'header + release strip': ['header.topbar', '.release-strip'],
  'every inline svg': ['svg'],
  'every button': ['button'],
};
for (const [name, selectors] of Object.entries(REMOVALS))
  for (const n of [1, 2, 3])
    test(`reduce: without ${name}, run ${n}`, async ({ page }) => {
      await page.goto('./');
      await expect(page.locator('html')).toHaveAttribute('data-ready', 'true', { timeout: 30_000 });
      const removed = await page.evaluate((sels) => {
        let c = 0;
        for (const s of sels) for (const e of document.querySelectorAll(s)) (e.remove(), c++);
        return c;
      }, selectors);
      const nodes = await page.evaluate(() => document.querySelectorAll('*').length);
      const rec = { name, n, removed, nodes };
      try {
        const r = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
        rec.outcome = 'scanned';
        rec.violations = r.violations.length;
      } catch (e) {
        rec.outcome = 'crash';
        rec.error = String(e).split('\n')[0];
        throw e;
      } finally {
        fs.mkdirSync('test-results', { recursive: true });
        fs.appendFileSync('test-results/reduce.jsonl', JSON.stringify(rec) + '\n');
      }
    });
