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
const PLAIN = `http://127.0.0.1:${PORT + 1}/icons/`;
const DESKTOP = {
  formFactor: 'desktop',
  screenEmulation: { mobile: false, width: 1350, height: 940, deviceScaleFactor: 1, disabled: false },
  throttlingMethod: 'simulate',
};
// Lighthouse's default mobile settings: emulated phone, simulated slow 4G and a 4x slower CPU.
const MOBILE = { formFactor: 'mobile', throttlingMethod: 'simulate' };
// "explorer-uncompressed" is served without compression, as all runs before 12 December 2026 were,
// so its score compares with those earlier runs under the same conditions.
const PAGES = {
  landing: [BASE, DESKTOP],
  explorer: [`${BASE}explorer/`, DESKTOP],
  'explorer-uncompressed': [`${PLAIN}explorer/`, DESKTOP],
  'landing-mobile': [BASE, MOBILE],
  'explorer-mobile': [`${BASE}explorer/`, MOBILE],
};
// First DOM node found in an audit's details, as "selector: snippet", for the summary table.
const nodeLabel = (v, depth = 0) => {
  if (!v || typeof v !== 'object' || depth > 6) return null;
  if (v.type === 'node' && (v.selector || v.snippet))
    return [v.selector, v.snippet?.slice(0, 100)]
      .filter(Boolean)
      .join(': ')
      .replace(/[\r\n|`]/g, ' ');
  for (const x of Array.isArray(v) ? v : Object.values(v)) {
    const r = nodeLabel(x, depth + 1);
    if (r) return r;
  }
  return null;
};
const METRICS = {
  FCP: 'first-contentful-paint',
  LCP: 'largest-contentful-paint',
  TBT: 'total-blocking-time',
  CLS: 'cumulative-layout-shift',
  SI: 'speed-index',
};
const CATEGORIES = ['performance', 'accessibility', 'best-practices', 'seo'];

fs.mkdirSync(OUT, { recursive: true });
const serve = (port, env = {}) =>
  spawn(process.execPath, [path.join(HERE, '../../scripts/serve.mjs'), SITE, String(port), '/icons/'], {
    stdio: 'ignore',
    env: { ...process.env, ...env },
  });
const server = serve(PORT);
const plainServer = serve(PORT + 1, { SERVE_GZIP: '0' });
const summary = { tool: 'lighthouse 13.8.0', site: SITE, pages: {} };
let chrome;
try {
  for (let i = 0; i < 50; i++) {
    try {
      if ((await fetch(BASE)).ok && (await fetch(PLAIN)).ok) break;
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
  for (const [name, [url, settings]] of Object.entries(PAGES)) {
    try {
      const r = await lighthouse(url, {
        port: chrome.port,
        output: ['html', 'json'],
        onlyCategories: CATEGORIES,
        ...settings,
      });
      fs.writeFileSync(path.join(OUT, `${name}.html`), r.report[0]);
      fs.writeFileSync(path.join(OUT, `${name}.json`), r.report[1]);
      const lhr = r.lhr;
      summary.pages[name] = {
        url,
        scores: Object.fromEntries(CATEGORIES.map((c) => [c, lhr.categories[c]?.score ?? null])),
        formFactor: settings.formFactor,
        metrics: Object.fromEntries(
          Object.entries(METRICS).map(([k, id]) => [k, lhr.audits[id]?.numericValue ?? null]),
        ),
        lcpElement: nodeLabel(lhr.audits['largest-contentful-paint-element']?.details),
        // The elements that moved, largest contribution first, so a layout shift can be traced to its cause.
        layoutShifts: (lhr.audits['layout-shifts']?.details?.items || [])
          .slice(0, 5)
          .map((i) => ({ score: i.score ?? null, element: nodeLabel(i) })),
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
  plainServer.kill();
}
fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
const lines = [
  '### Lighthouse (report only)',
  '',
  '| Page | Form factor | Performance | Accessibility | Best practices | SEO | FCP ms | LCP ms | TBT ms | CLS | Speed Index ms | LCP element |',
  '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |',
];
for (const [name, p] of Object.entries(summary.pages)) {
  const s = p.scores || {};
  const m = p.metrics || {};
  const f = (v) => (v == null ? 'not executed' : Math.round(v * 100));
  const ms = (v) => (v == null ? '-' : Math.round(v));
  lines.push(
    `| ${name} | ${p.formFactor || '-'} | ${f(s.performance)} | ${f(s.accessibility)} | ${f(s['best-practices'])} | ${f(s.seo)} | ${ms(m.FCP)} | ${ms(m.LCP)} | ${ms(m.TBT)} | ${m.CLS == null ? '-' : m.CLS.toFixed(3)} | ${ms(m.SI)} | ${p.lcpElement ? '`' + String(p.lcpElement).replace(/[|`]/g, '') + '`' : '-'} |`,
  );
}
for (const [name, p] of Object.entries(summary.pages))
  for (const s of p.layoutShifts || [])
    lines.push(
      `- layout shift on ${name}: ${s.score == null ? '-' : s.score.toFixed(3)} ${s.element || 'unknown element'}`,
    );
if (summary.status) lines.push('', `Lighthouse did not run: ${summary.error}`);
const text = lines.join('\n') + '\n';
process.stdout.write(text);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, text);
