// DXBMARK Premium Duotone colour-role engine. Generates sources/duotone/roles.generated.json.
// Deterministic: same Tabler release -> same roles. Run: node scripts/roles.mjs
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import { pathMetrics } from './lib/metrics.mjs';
import { OVERRIDES } from '../sources/duotone/overrides.mjs';
const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const UP = path.join(ROOT, 'node_modules/@tabler/icons');
const OUT = JSON.parse(fs.readFileSync(path.join(UP, 'tabler-nodes-outline.json'), 'utf8'));
const META = JSON.parse(fs.readFileSync(path.join(UP, 'icons.json'), 'utf8'));
const names = Object.keys(OUT).sort();
const NAMES = new Set(names);
// Suffixes that Tabler draws as a small overlay glyph on top of a base icon (semantic modifiers).
const MODIFIERS = new Set([
  'plus',
  'minus',
  'x',
  'pin',
  'check',
  'down',
  'up',
  'search',
  'exclamation',
  'dollar',
  'bolt',
  'cancel',
  'code',
  'cog',
  'heart',
  'pause',
  'question',
  'share',
  'star',
  'spark',
  'key',
  'flame',
  'edit',
  'discount',
  'bitcoin',
  'ai',
  'dot',
  'user',
  'asterisk',
  'scan',
  'lock',
  'play',
  'percentage',
  'shield',
  'link',
  'bell',
  'clock',
  'cloud',
  'sparkles',
  'export',
  'import',
  'download',
  'upload',
  'settings',
  'bar',
  'event',
  'filled-off',
  'shared',
  'heart',
  'bitcoin',
]);
const SLASH = /^M3 3l18 18$/;
// Categories whose glyphs read as one shape: no automatic accent split (letters, numerals, plain arrows, math signs, zodiac).
const NO_DETAIL = new Set(['Letters', 'Numbers', 'Text', 'Math', 'Arrows', 'Zodiac', 'Gender', 'Logic', 'Currencies']);
// Arrows that move relative to a reference element (bar, arc, frame): the moving arrow is the accent.
const ARROW_REF = /(^|-)(bar|arc|autofit|line|lines|ramp|guide|iteration|capsule)(-|$)/;
const GRID = 24 * 24;
const cache = new Map();
const M = (d) => {
  if (!cache.has(d)) cache.set(d, pathMetrics(d));
  return cache.get(d);
};
const inside = (a, b, t = 0.6) =>
  a.x >= b.x - t && a.y >= b.y - t && a.x + a.w <= b.x + b.w + t && a.y + a.h <= b.y + b.h + t;
const isDot = (m) => m.w < 0.6 && m.h < 0.6;
function baseOf(n) {
  const p = n.split('-');
  for (let i = p.length - 1; i > 0; i--) {
    const b = p.slice(0, i).join('-');
    if (NAMES.has(b)) return { base: b, suffix: p.slice(i).join('-') };
  }
  return null;
}
function pickFill(ms, accent) {
  // the largest closed, non-accent path that encloses a meaningful area
  let best = -1;
  ms.forEach((m, i) => {
    if (!accent.includes(i) && m.closed && m.fillArea >= GRID * 0.12 && (best < 0 || m.fillArea > ms[best].fillArea))
      best = i;
  });
  return best < 0 ? [] : [best];
}
const ratio = (ms, idx) => idx.reduce((s, i) => s + ms[i].ink, 0) / ms.reduce((s, m) => s + m.ink, 0);
function roles(n) {
  const nodes = OUT[n];
  const ms = nodes.map(([, a]) => M(a.d));
  const cat = META[n].category;
  if (cat === 'Brand') return { c: 'brand-excluded', a: [], f: [] };
  if (OVERRIDES[n]) return { c: 'manual', ...OVERRIDES[n] };
  // 1. "off" icons: the diagonal slash is the meaning-carrying stroke
  const slash = nodes.findIndex(([, a]) => SLASH.test(a.d));
  if (n.endsWith('-off') && slash >= 0 && nodes.length > 1 && ratio(ms, [slash]) <= 0.55)
    return { c: 'off-slash', a: [slash], f: [] };
  // 2. modifier glyphs (file-plus, cloud-upload ...): paths added to the base icon in an outer corner
  const bo = baseOf(n);
  if (bo && MODIFIERS.has(bo.suffix) && nodes.length > 1) {
    const baseD = new Set(OUT[bo.base].map(([, a]) => a.d));
    const grid = new Set();
    for (const [, a] of OUT[bo.base])
      for (const q of M(a.d).pts)
        for (let dx = -1; dx <= 1; dx++)
          for (let dy = -1; dy <= 1; dy++) grid.add(`${Math.round(q.x / 0.3) + dx},${Math.round(q.y / 0.3) + dy}`);
    const onBase = (i) => {
      const ps = ms[i].pts;
      return ps.filter((q) => grid.has(`${Math.round(q.x / 0.3)},${Math.round(q.y / 0.3)}`)).length / ps.length;
    };
    // a path redrawn from the base geometry (truncated to make room for the glyph) stays primary
    const added = nodes.map((x, i) => i).filter((i) => !baseD.has(nodes[i][1].d) && onBase(i) < 0.85);
    const corner = added.filter((i) => {
      const m = ms[i];
      return m.w <= 10 && m.h <= 10 && m.x >= 12.5 && (m.y >= 12.5 || m.y + m.h <= 11.5);
    });
    const acc = corner;
    const r = ratio(ms, acc);
    if (acc.length && acc.length < nodes.length && r >= 0.05 && r <= 0.55)
      return { c: 'modifier', a: acc, f: pickFill(ms, acc) };
  }
  if (nodes.length === 1) {
    const f = pickFill(ms, []);
    return f.length ? { c: 'tint', a: [], f } : { c: 'mono', a: [], f: [] };
  }
  // 3. content inside a container (device screens, documents, badges)
  const areas = ms.map((m) => m.w * m.h);
  const ci = areas.indexOf(Math.max(...areas));
  const box = ms[ci];
  if (box.closed && box.w * box.h >= 64) {
    let inner = ms.map((m, i) => i).filter((i) => i !== ci && inside(ms[i], box) && areas[i] < areas[ci] * 0.7);
    if (inner.length) {
      if (ratio(ms, inner) > 0.38) {
        inner.sort((x, y) => ms[x].ink - ms[y].ink);
        const keep = [];
        for (const i of inner) {
          if (ratio(ms, [...keep, i]) > 0.38) break;
          keep.push(i);
        }
        inner = keep;
      }
      if (inner.length && ratio(ms, inner) >= 0.04)
        return { c: 'content', a: inner.sort((x, y) => x - y), f: pickFill(ms, inner) };
    }
  }
  // 4. small closed markers on open strokes (arrow-*-circle, arrow-*-square, rotary arrows)
  const markers = ms.map((m, i) => i).filter((i) => ms[i].closed && ms[i].w <= 6.5 && ms[i].h <= 6.5 && !isDot(ms[i]));
  if (markers.length && markers.length < nodes.length && ms.some((m) => !m.closed) && ratio(ms, markers) <= 0.45)
    return { c: 'marker', a: markers, f: [] };
  // 5. dots (status, indicators)
  const dots = ms.map((m, i) => i).filter((i) => isDot(ms[i]));
  if (dots.length && dots.length < nodes.length && ratio(ms, dots) <= 0.45)
    return { c: 'dot', a: dots, f: pickFill(ms, dots) };
  // 6. a clearly secondary detail stroke. Not used where splitting a glyph would change its reading.
  if (NO_DETAIL.has(cat) && !(cat === 'Arrows' && ARROW_REF.test(n))) {
    const f = pickFill(ms, []);
    return f.length ? { c: 'tint', a: [], f } : { c: 'mono', a: [], f: [] };
  }
  const inks = ms.map((m) => m.ink);
  const max = Math.max(...inks);
  const min = Math.min(...inks);
  if (max / Math.max(min, 1) < 1.6) {
    const f = pickFill(ms, []);
    return f.length ? { c: 'tint', a: [], f } : { c: 'uniform-mono', a: [], f: [] };
  }
  const order = inks.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]);
  const acc = [];
  for (const [v, i] of order) {
    if (v > max * 0.5) break;
    if (ratio(ms, [...acc, i]) > 0.38) break;
    acc.push(i);
  }
  if (acc.length && ratio(ms, acc) >= 0.06) return { c: 'detail', a: acc.sort((x, y) => x - y), f: pickFill(ms, acc) };
  const f = pickFill(ms, []);
  return f.length ? { c: 'tint', a: [], f } : { c: 'mono', a: [], f: [] };
}
const out = {};
const counts = {};
const t0 = Date.now();
for (const n of names) {
  const r = roles(n);
  const ms = OUT[n].map(([, a]) => M(a.d));
  const accentInk16 = r.a.reduce((s, i) => s + ms[i].ink16, 0);
  out[n] = {
    c: r.c,
    a: r.a,
    f: r.f,
    ar: r.a.length ? +ratio(ms, r.a).toFixed(3) : 0,
    v16: r.a.length ? accentInk16 >= 4 : null,
    ...(r.note ? { note: r.note } : {}),
  };
  counts[r.c] = (counts[r.c] || 0) + 1;
}
fs.writeFileSync(
  path.join(ROOT, 'sources/duotone/roles.generated.json'),
  JSON.stringify({ tabler: '3.56.0', generatedBy: 'scripts/roles.mjs', classes: counts, roles: out }),
);
console.log('roles', names.length, 'in', ((Date.now() - t0) / 1000).toFixed(1) + 's', counts);
