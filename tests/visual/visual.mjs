// SVG renderer visual regression: renders from the built package data with resvg and compares with committed PNG baselines.
// Usage: node tests/visual/visual.mjs [--update]   (needs a built package)
// Not a browser test: it checks the SVG output, not browser rasterisation. Browser tests: tests/playwright.
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';
const ROOT = path.resolve(fileURLToPath(new URL('../..', import.meta.url)));
const DIST = path.join(ROOT, 'package/dist/esm');
const { toSvg } = await import(path.join(DIST, 'core/render.js'));
const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'package/dist/metadata/icons.json'), 'utf8'));
const load = async (name) => (await import(path.join(DIST, 'data', name + '.js'))).default;
const SIZES = [16, 20, 24, 32, 48, 64, 96, 192];
const BASE = path.join(ROOT, 'tests/visual/baseline');
const OUT = path.join(ROOT, 'tests/visual/output');
const update = process.argv.includes('--update');
fs.mkdirSync(BASE, { recursive: true });
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const cases = [];
for (const c of meta.dxbmark)
  for (const v of ['outline', 'duotone'])
    for (const s of SIZES) cases.push({ data: c.data, v, s, bg: '#FFFFFF', color: '#0A1F46' });
for (const c of meta.dxbmark) cases.push({ data: c.data, v: 'duotone', s: 48, bg: '#0A1F46', color: '#FFFFFF' });
const eligible = meta.icons.filter((i) => i.duotone);
const step = Math.floor(eligible.length / 240);
for (let i = 0; i < eligible.length; i += step)
  for (const s of [16, 24, 96])
    cases.push({ data: eligible[i].data, v: 'duotone', s, bg: '#FFFFFF', color: '#0A1F46' });
let fail = 0,
  created = 0;
for (const k of cases) {
  const icon = await load(k.data);
  const svg = toSvg(icon, { variant: k.v, size: k.s, color: k.color });
  const png = new Resvg(svg, { background: k.bg }).render().asPng();
  const file = `${k.data}.${k.v}.${k.s}${k.bg === '#FFFFFF' ? '' : '.dark'}.png`;
  const bp = path.join(BASE, file);
  if (update || !fs.existsSync(bp)) {
    fs.writeFileSync(bp, png);
    created++;
    continue;
  }
  const a = PNG.sync.read(fs.readFileSync(bp)),
    b = PNG.sync.read(png);
  const diff = new PNG({ width: a.width, height: a.height });
  const n = a.width === b.width ? pixelmatch(a.data, b.data, diff.data, a.width, a.height, { threshold: 0.1 }) : -1;
  if (n !== 0) {
    fail++;
    fs.writeFileSync(path.join(OUT, file.replace('.png', '.diff.png')), PNG.sync.write(diff));
    console.log('DIFF', file, n, 'pixels');
  }
}
console.log(
  `${cases.length} renders, ${created} baselines written, ${cases.length - created - fail} matched, ${fail} differ`,
);
process.exit(fail ? 1 : 0);
