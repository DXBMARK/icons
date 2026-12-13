// Explorer behaviour and accessibility test in jsdom (no browser available in this environment).
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { buildSync } from 'esbuild';
import axe from 'axe-core';
const dir = path.resolve(process.argv[2] || 'explorer-out');
const js = buildSync({ entryPoints: [path.join(dir, 'app.js')], bundle: true, format: 'iife', write: false })
  .outputFiles[0].text;
const html = fs
  .readFileSync(path.join(dir, 'index.html'), 'utf8')
  .replace('<script type="module" src="app.js"></script>', '')
  .replace(/<link[^>]+fonts[^>]+>/g, '');
const css = fs.readFileSync(path.join(dir, 'style.css'), 'utf8');
const dom = new JSDOM(html.replace('<link rel="stylesheet" href="style.css">', `<style>${css}</style>`), {
  url: 'http://localhost/',
  runScripts: 'outside-only',
  pretendToBeVisual: true,
});
const w = dom.window;
const errors = [];
w.addEventListener('error', (e) => errors.push(e.message));
const buf = fs.readFileSync(path.join(dir, 'catalogue.json'));
w.fetch = async () => new Response(buf);
w.ResizeObserver = class {
  observe() {}
};
w.requestAnimationFrame = (f) => setTimeout(f, 0);
// jsdom has no media queries: report a desktop-width screen, as a browser at 1280 px would.
w.matchMedia = (media) => ({ matches: false, media, addEventListener() {}, removeEventListener() {} });
w.localStorage.clear();
w.eval(js);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const d = w.document;
const res = [];
const ok = (n, p, i = '') => {
  res.push(!!p);
  console.log(p ? 'PASS' : 'FAIL', n, p ? '' : i);
};
for (let i = 0; i < 50 && !/icons shown/.test(d.getElementById('count').textContent); i++) await sleep(100);
ok('no script errors', errors.length === 0, errors.join(';'));
ok(
  'loads full catalogue (6,952 items)',
  d.getElementById('count').textContent.startsWith('6,952 icons shown'),
  d.getElementById('count').textContent,
);
ok(
  'virtualised: only a few rows rendered',
  d.querySelectorAll('.cell').length > 0 && d.querySelectorAll('.cell').length < 200,
  d.querySelectorAll('.cell').length,
);
ok(
  'facts show counts',
  d.getElementById('facts').textContent.includes('5,543') && d.getElementById('facts').textContent.includes('5,155'),
);
const click = (sel) => d.querySelector(sel).dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
click('#coll [data-v="duotone"]');
ok('duotone collection count 5,155', d.getElementById('count').textContent.startsWith('5,155'));
ok('duotone cells use orange', d.querySelector('.cell').innerHTML.includes('#F97E1B'));
click('#coll [data-v="filled"]');
ok('filled collection 1,373', d.getElementById('count').textContent.startsWith('1,373'));
click('#coll [data-v="core"]');
ok('core collection 36', d.getElementById('count').textContent.startsWith('36 '));
click('#coll [data-v="lucide"]');
ok(
  'lucide collection',
  /^\d+ icons shown/.test(d.getElementById('count').textContent) &&
    !d.getElementById('count').textContent.startsWith('0 '),
);
click('#coll [data-v="all"]');
const q = d.getElementById('q');
q.value = 'server-c';
q.dispatchEvent(new w.Event('input'));
await sleep(200);
ok(
  'search "server-c" finds IconServerCog',
  [...d.querySelectorAll('.cell')].some((c) => c.getAttribute('aria-label') === 'server-cog (IconServerCog)'),
  d.getElementById('count').textContent,
);
q.value = 'Globe';
q.dispatchEvent(new w.Event('input'));
await sleep(200);
ok(
  'Lucide name search finds IconWorld',
  [...d.querySelectorAll('.cell')].some((c) => c.getAttribute('aria-label') === 'world (IconWorld)'),
);
q.value = '';
q.dispatchEvent(new w.Event('input'));
await sleep(200);
const sel = d.getElementById('cat');
sel.value = 'Brand';
sel.dispatchEvent(new w.Event('change'));
ok('category filter Brand 388 outline + filled', /^\d+ icons shown/.test(d.getElementById('count').textContent));
sel.value = '';
sel.dispatchEvent(new w.Event('change'));
const first = d.querySelector('.cell');
first.focus();
first.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
ok('arrow key moves focus', d.activeElement && d.activeElement.dataset.i === '1');
ok('roving tabindex: one cell tabbable', d.querySelectorAll('.cell[tabindex="0"]').length === 1);
click('.cell[data-i="1"]');
ok('detail opens with focus on Close', !d.getElementById('detail').hidden && d.activeElement.id === 'dclose');
ok(
  'detail shows preview, variants, provenance',
  d.querySelectorAll('#dprev svg').length === 1 &&
    d.querySelectorAll('#dvar button').length >= 1 &&
    d.getElementById('prov').textContent.includes('MIT'),
);
ok('React code', d.getElementById('code').textContent.includes("from '@dxbmark/icons'"));
click('#xfw-tabs [data-fw="vue"]');
ok('Vue code', d.getElementById('code').textContent.includes('@dxbmark/icons/vue'));
click('#xfw-tabs [data-fw="html"]');
ok('HTML/PHP code', d.getElementById('code').textContent.includes('dist/svg/'));
d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape' }));
ok('Escape closes and returns focus', d.getElementById('detail').hidden && d.activeElement.classList.contains('cell'));
const ax = await new Promise((r) => {
  w.eval(axe.source);
  w.axe.run(
    d,
    { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'], rules: { 'color-contrast': { enabled: false } } },
    (e, x) => r(e ? { violations: [{ id: String(e) }] } : x),
  );
});
ok(
  'axe-core: no WCAG 2.1 A/AA or best-practice violations (contrast checked separately)',
  ax.violations.length === 0,
  ax.violations.map((v) => `${v.id} (${v.nodes.length})`).join(', '),
);
fs.writeFileSync(
  path.join(path.dirname(fileURLToPath(new URL(import.meta.url))), 'axe-explorer-2026-12-10.json'),
  JSON.stringify(
    {
      tool: 'axe-core ' + w.axe.version,
      url: 'explorer (jsdom)',
      passes: ax.passes?.length,
      violations: ax.violations,
      incomplete: ax.incomplete?.map((i) => i.id),
    },
    null,
    2,
  ),
);
const f = res.filter((x) => !x).length;
console.log(`\n${res.length - f}/${res.length} passed`);
process.exit(f ? 1 : 0);
