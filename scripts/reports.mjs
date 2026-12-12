// Generates the data-driven reports in docs/reports from the built package and tarball.
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const R = path.join(ROOT, 'docs/reports');
fs.mkdirSync(R, { recursive: true });
const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'package/dist/metadata/icons.json'), 'utf8'));
const csv = (rows) =>
  rows
    .map((r) => r.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : c)).join(','))
    .join('\n') + '\n';
// 1. Duotone coverage, one row per icon
const CLS = {
  modifier: 'supported: modifier glyph accent',
  'off-slash': 'supported: off slash accent',
  content: 'supported: content accent',
  marker: 'supported: marker accent',
  dot: 'supported: dot accent',
  detail: 'supported: detail accent',
  manual: 'supported: manually reviewed',
  tint: 'supported: tint-only alternative',
  mono: 'supported: single-colour alternative',
  'uniform-mono': 'supported: single-colour alternative (equal parts)',
  'brand-excluded': 'unsupported: brand mark, not recoloured',
};
fs.writeFileSync(
  path.join(R, 'duotone-coverage.csv'),
  csv([
    [
      'icon',
      'component',
      'category',
      'status',
      'class',
      'accent_paths',
      'tint_paths',
      'accent_ink_ratio',
      'accent_visible_16px',
      'filled_available',
      'description',
    ],
    ...meta.icons.map((i) => [
      i.name,
      i.component,
      i.category,
      i.duotone ? 'supported' : 'unsupported',
      i.duotone ? i.duotone.class : 'brand-excluded',
      i.duotone ? i.duotone.accent.join(' ') : '',
      i.duotone ? i.duotone.fill.join(' ') : '',
      i.duotone ? i.duotone.accentInkRatio : '',
      i.duotone ? (i.duotone.accentVisibleAt16 ?? '') : '',
      i.filled,
      CLS[i.duotone ? i.duotone.class : 'brand-excluded'],
    ]),
  ]),
);
const byCat = {};
for (const i of meta.icons) {
  const c = (byCat[i.category] = byCat[i.category] || { total: 0, two: 0, tint: 0, single: 0, excluded: 0 });
  c.total++;
  const k = i.duotone ? i.duotone.class : 'brand-excluded';
  if (k === 'brand-excluded') c.excluded++;
  else if (k === 'tint') c.tint++;
  else if (k === 'mono' || k === 'uniform-mono') c.single++;
  else c.two++;
}
const classCounts = meta.duotone.classes;
fs.writeFileSync(
  path.join(R, 'duotone-coverage-summary.json'),
  JSON.stringify(
    { tabler: meta.upstream.version, totals: meta.duotone, byClass: classCounts, byCategory: byCat },
    null,
    2,
  ),
);
// 2. Package content inventory from the real tarball
const tgz = fs.readdirSync(path.join(ROOT, 'package')).find((f) => f.endsWith('.tgz'));
if (!tgz) throw new Error('No package tarball in package/: run the build first');
// No shell: tar gets the path as one argument, so spaces or shell characters in it cannot change the command.
const list = execFileSync('tar', ['-tvzf', path.join(ROOT, 'package', tgz)], { maxBuffer: 1 << 28 })
  .toString()
  .trim()
  .split('\n')
  .map((l) => {
    const p = l.trim().split(/\s+/);
    return { size: +p[2], file: p[p.length - 1].replace(/^package\//, '') };
  });
const groups = {};
for (const f of list) {
  const key = f.file.includes('/')
    ? f.file
        .split('/')
        .slice(0, f.file.startsWith('dist/esm/') || f.file.startsWith('dist/svg/') ? 3 : 2)
        .join('/')
    : f.file;
  const x = (groups[key] = groups[key] || { files: 0, bytes: 0 });
  x.files++;
  x.bytes += f.size;
}
fs.writeFileSync(
  path.join(R, 'package-inventory.csv'),
  csv([
    ['path', 'files', 'bytes'],
    ...Object.entries(groups)
      .sort()
      .map(([k, v]) => [k, v.files, v.bytes]),
  ]),
);
fs.writeFileSync(path.join(R, 'package-files.txt'), list.map((f) => `${f.size}\t${f.file}`).join('\n') + '\n');
const sum = list.reduce((s, f) => s + f.size, 0);
console.log(
  'coverage rows',
  meta.icons.length,
  '| inventory',
  list.length,
  'files',
  sum,
  'bytes unpacked |',
  Object.keys(groups).length,
  'groups',
);
