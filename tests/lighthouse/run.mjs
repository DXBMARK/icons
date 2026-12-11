// Lighthouse audit of the built documentation site (landing page and Icon Explorer).
// Runs in the full-validation browser job, after `site/` exists, with the Chromium build that
// Playwright pins. Report only: scores and reports are recorded as evidence and do not gate the run.
// Accessibility gating is done by the axe tests in tests/playwright and tests/playwright-site.
//
//   cd tests/lighthouse && npm ci --ignore-scripts && node run.mjs ../../site
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import { chromium } from '../../node_modules/playwright-core/index.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SITE = path.resolve(process.argv[2] || path.join(HERE, '../../site'));
const OUT = path.join(HERE, 'report');
const PORT = 4311;
const BASE = `http://127.0.0.1:${PORT}/icons/`;
const PAGES = { landing: BASE, explorer: `${BASE}explorer/` };
const CATEGORIES = ['performance', 'accessibility', 'best-practices', 'seo'];

fs.mkdirSync(OUT, { recursive: true });
const server = spawn(process.execPath, [path.join(HERE, '../../scripts/serve.mjs'), SITE, String(PORT), '/icons/'], {
  stdio: 'ignore',
});
const summary = { tool: 'lighthouse 13.8.0', formFactor: 'desktop', site: SITE, pages: {} };
let chrome;
try {
  for (let i = 0; i < 50; i++) {
    try {
      if ((await fetch(BASE)).ok) break;
    } catch {
      /* server still starting */
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  const chromePath = chromium.executablePath();
  if (!fs.existsSync(chromePath)) throw new Error(`Chromium not installed at ${chromePath}`);
  chrome = await chromeLauncher.launch({
    chromePath,
    chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu'],
  });
  for (const [name, url] of Object.entries(PAGES)) {
    try {
      const r = await lighthouse(url, {
        port: chrome.port,
        output: ['html', 'json'],
        onlyCategories: CATEGORIES,
        formFactor: 'desktop',
        screenEmulation: { mobile: false, width: 1350, height: 940, deviceScaleFactor: 1, disabled: false },
        throttlingMethod: 'simulate',
      });
      fs.writeFileSync(path.join(OUT, `${name}.html`), r.report[0]);
      fs.writeFileSync(path.join(OUT, `${name}.json`), r.report[1]);
      const lhr = r.lhr;
      summary.pages[name] = {
        url,
        scores: Object.fromEntries(CATEGORIES.map((c) => [c, lhr.categories[c]?.score ?? null])),
        runtimeError: lhr.runtimeError?.code || null,
        failedAccessibilityAudits: Object.values(lhr.audits)
          .filter((a) => a.score === 0 && lhr.categories.accessibility.auditRefs.some((x) => x.id === a.id))
          .map((a) => a.id),
      };
    } catch (e) {
      summary.pages[name] = { url, status: 'NOT EXECUTED', error: String(e?.message || e) };
    }
  }
} catch (e) {
  summary.status = 'NOT EXECUTED';
  summary.error = String(e?.message || e);
} finally {
  if (chrome) await chrome.kill();
  server.kill();
}
fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
const lines = [
  '### Lighthouse (report only, desktop)',
  '',
  '| Page | Performance | Accessibility | Best practices | SEO |',
  '| --- | --- | --- | --- | --- |',
];
for (const [name, p] of Object.entries(summary.pages)) {
  const s = p.scores || {};
  const f = (v) => (v == null ? 'not executed' : Math.round(v * 100));
  lines.push(`| ${name} | ${f(s.performance)} | ${f(s.accessibility)} | ${f(s['best-practices'])} | ${f(s.seo)} |`);
}
if (summary.status) lines.push('', `Lighthouse did not run: ${summary.error}`);
const text = lines.join('\n') + '\n';
process.stdout.write(text);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, text);
