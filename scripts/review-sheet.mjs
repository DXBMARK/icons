// Contact sheet for visual review of duotone roles. node scripts/review-sheet.mjs <out.png> <names...|@class:NAME|@cat:NAME> [--size 32] [--limit 120] [--dark]
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import { nodesOf } from '../src/core/render.js';
const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const UP = path.join(ROOT, 'node_modules/@tabler/icons');
const OUT = JSON.parse(fs.readFileSync(path.join(UP, 'tabler-nodes-outline.json'), 'utf8'));
const META = JSON.parse(fs.readFileSync(path.join(UP, 'icons.json'), 'utf8'));
const R = JSON.parse(fs.readFileSync(path.join(ROOT, 'sources/duotone/roles.generated.json'), 'utf8')).roles;
const args = process.argv.slice(2);
const file = args.shift();
const opt = (k, d) => {
  const i = args.indexOf(k);
  if (i < 0) return d;
  const v = args[i + 1];
  args.splice(i, 2);
  return v;
};
const size = +opt('--size', 32);
const limit = +opt('--limit', 120);
const offset = +opt('--offset', 0);
const dark = args.includes('--dark');
const sel = args.filter((a) => a !== '--dark');
let names = [];
for (const s of sel) {
  if (s.startsWith('@class:')) names.push(...Object.keys(R).filter((n) => R[n].c === s.slice(7)));
  else if (s.startsWith('@cat:')) names.push(...Object.keys(R).filter((n) => META[n].category === s.slice(5)));
  else names.push(s);
}
names = names.slice(offset, offset + limit);
const cols = 10,
  cw = Math.max(110, size * 2.4),
  ch = size + 34;
const rows = Math.ceil(names.length / cols);
const P = dark ? '#FFFFFF' : '#0A1F46',
  S = '#F97E1B',
  bg = dark ? '#0A1F46' : '#FFFFFF',
  fg = dark ? '#CBD5E1' : '#475569';
const cell = (n, i) => {
  const x = (i % cols) * cw,
    y = Math.floor(i / cols) * ch;
  const icon = { id: n, o: OUT[n], r: R[n].c === 'brand-excluded' ? null : R[n] };
  const nodes = icon.r ? nodesOf(icon, 'duotone') : OUT[n].map(([t, a]) => [t, { ...a, stroke: 'primary' }]);
  const g = nodes
    .map(
      ([t, a]) =>
        `<${t} ${Object.entries(a)
          .filter(([k]) => k !== 'key')
          .map(([k, v]) => `${k}="${v === 'primary' ? P : v === 'secondary' ? S : v}"`)
          .join(' ')}/>`,
    )
    .join('');
  return `<g transform="translate(${x + (cw - size) / 2},${y + 6})"><svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${g}</svg></g><text x="${x + cw / 2}" y="${y + size + 20}" font-family="sans-serif" font-size="9" fill="${fg}" text-anchor="middle">${n.slice(0, 22)}</text>`;
};
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${cols * cw}" height="${rows * ch}"><rect width="100%" height="100%" fill="${bg}"/>${names.map(cell).join('')}</svg>`;
fs.writeFileSync(file, new Resvg(svg, { font: { loadSystemFonts: true } }).render().asPng());
console.log(file, names.length);
