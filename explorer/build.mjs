// Builds the DXBMARK Icon Explorer from the generated package (local data only). node explorer/build.mjs <outDir>
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const DIST = path.join(ROOT, 'package/dist');
const OUTDIR = path.resolve(process.argv[2] || path.join(ROOT, 'explorer-out'));
fs.mkdirSync(OUTDIR, { recursive: true });
const meta = JSON.parse(fs.readFileSync(path.join(DIST, 'metadata/icons.json'), 'utf8'));
const FIL = JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules/@tabler/icons/tabler-nodes-filled.json'), 'utf8'));
const OUT = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'node_modules/@tabler/icons/tabler-nodes-outline.json'), 'utf8'),
);
const d = (nodes) =>
  nodes.map(([, a]) =>
    Object.keys(a).filter((k) => k !== 'key').length > 1
      ? [a.d, Object.fromEntries(Object.entries(a).filter(([k]) => k !== 'key' && k !== 'd'))]
      : a.d,
  );
const cats = [...new Set(meta.icons.map((i) => i.category))].sort();
const luc = {};
for (const m of meta.lucide)
  if (m.target) {
    const t = m.target.startsWith('IconDx:') ? 'IconDx' + m.target.slice(7) : m.target;
    (luc[t] = luc[t] || []).push(m.lucide);
  }
const catalogue = {
  version: meta.package.version,
  tabler: meta.upstream.version,
  counts: meta.counts,
  duotone: meta.duotone,
  categories: cats,
  // [name, categoryIndex, tags, paths, roles|0, filledPaths|0, duotoneClass]
  icons: meta.icons.map((i) => [
    i.name,
    cats.indexOf(i.category),
    i.tags.join(' '),
    d(OUT[i.name]),
    i.duotone ? [i.duotone.accent, i.duotone.fill] : 0,
    FIL[i.name] ? d(FIL[i.name]) : 0,
    i.duotone ? i.duotone.class : 'brand-excluded',
  ]),
  core: meta.dxbmark.map((c) => [c.component, c.label, c.category, c.source.slice(7), [c.roles.a, c.roles.f], c.id]),
  lucide: luc,
};
fs.writeFileSync(path.join(OUTDIR, 'catalogue.json'), JSON.stringify(catalogue));
for (const f of ['index.html', 'app.js', 'style.css'])
  fs.copyFileSync(path.join(ROOT, 'explorer/src', f), path.join(OUTDIR, f));
fs.copyFileSync(path.join(DIST, 'esm/core/render.js'), path.join(OUTDIR, 'render.js'));
// Self-hosted Inter (OFL-1.1): no request to a third-party font service. The licence travels with the font file.
fs.mkdirSync(path.join(OUTDIR, 'fonts'), { recursive: true });
fs.copyFileSync(
  path.join(ROOT, 'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2'),
  path.join(OUTDIR, 'fonts/inter-latin-wght-normal.woff2'),
);
fs.copyFileSync(path.join(ROOT, 'node_modules/@fontsource-variable/inter/LICENSE'), path.join(OUTDIR, 'fonts/OFL.txt'));
console.log(
  'explorer ->',
  OUTDIR,
  (fs.statSync(path.join(OUTDIR, 'catalogue.json')).size / 1e6).toFixed(2) + ' MB catalogue',
  catalogue.icons.length,
  'icons',
);
