// DXBMARK Core size test: every Core icon, outline (A) and duotone (B), at 16 20 24 32 48 64 96 192 px, light and dark.
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import { toSvg } from '../src/core/render.js';
import { CORE } from '../sources/dxbmark/core.mjs';
const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const UP = path.join(ROOT, 'node_modules/@tabler/icons');
const OUT = JSON.parse(fs.readFileSync(path.join(UP, 'tabler-nodes-outline.json'), 'utf8'));
const R = JSON.parse(fs.readFileSync(path.join(ROOT, 'sources/duotone/roles.generated.json'), 'utf8')).roles;
const SIZES = [16, 20, 24, 32, 48, 64, 96, 192];
export const coreIcon = (c) => ({
  id: 'dx-' + c.tabler,
  o: OUT[c.tabler],
  r: c.a ? { a: c.a, f: c.f || [] } : { a: R[c.tabler].a, f: R[c.tabler].f },
});
const only = process.argv.slice(3);
const list = only.length ? CORE.filter((c) => only.includes(c.name)) : CORE;
const file = process.argv[2] || 'review/core-sizes.png';
const rowH = 210,
  label = 210;
let y = 0;
const parts = [];
for (const c of list) {
  const ic = coreIcon(c);
  let x = label;
  parts.push(
    `<text x="12" y="${y + 100}" font-family="sans-serif" font-size="14" fill="#0A1F46">${c.label}</text><text x="12" y="${y + 118}" font-family="sans-serif" font-size="10" fill="#64748b">IconDx${c.name}</text>`,
  );
  for (const [variant, dark] of [
    ['outline', false],
    ['duotone', false],
    ['duotone', true],
  ]) {
    const bg = dark ? '#0A1F46' : '#FFFFFF';
    const w = SIZES.reduce((s, z) => s + z + 18, 0);
    if (dark) parts.push(`<rect x="${x - 8}" y="${y}" width="${w}" height="${rowH - 8}" fill="${bg}"/>`);
    for (const s of SIZES) {
      const svg = toSvg(ic, { size: s, variant, color: dark ? '#FFFFFF' : '#0A1F46' });
      parts.push(`<g transform="translate(${x},${y + (rowH - 8 - s) / 2})">${svg}</g>`);
      x += s + 18;
    }
    x += 10;
  }
  y += rowH;
}
const width = label + 3 * (SIZES.reduce((s, z) => s + z + 18, 0) + 10);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${y}"><rect width="100%" height="100%" fill="#fff"/>${parts.join('')}</svg>`;
fs.writeFileSync(file, new Resvg(svg, { font: { loadSystemFonts: true } }).render().asPng());
console.log(file, list.length, 'icons x', SIZES.length, 'sizes x 3 modes');
