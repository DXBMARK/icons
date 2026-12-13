// Builds the DXBMARK Icon Explorer from the generated package (local data only). node explorer/build.mjs <outDir>
import { fileURLToPath, pathToFileURL } from 'node:url';
import { replaceOnce } from '../scripts/lib/encoding.mjs';
import { canonicalFrom } from '../scripts/lib/site-url.mjs';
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
  // Old upstream names that still resolve to an icon (alias -> component), so search finds them too.
  aliases: meta.aliases,
};
fs.writeFileSync(path.join(OUTDIR, 'catalogue.json'), JSON.stringify(catalogue));
for (const f of ['app.js', 'style.css']) fs.copyFileSync(path.join(ROOT, 'explorer/src', f), path.join(OUTDIR, f));
// Shared interface files for the landing page and the Explorer (website/shared). tokens.css is generated from tokens.mjs.
const SHARED = path.join(ROOT, 'website/shared');
fs.mkdirSync(path.join(OUTDIR, 'shared'), { recursive: true });
for (const f of ['ui.css', 'ui.js', 'highlight.js', 'frameworks.js'])
  fs.copyFileSync(path.join(SHARED, f), path.join(OUTDIR, 'shared', f));
fs.copyFileSync(path.join(SHARED, 'marks/README.md'), path.join(OUTDIR, 'shared/MARKS-NOTICE.md'));
const { tokensCss } = await import(pathToFileURL(path.join(SHARED, 'tokens.mjs')).href);
fs.writeFileSync(path.join(OUTDIR, 'shared/tokens.css'), tokensCss());

// First paint without waiting for catalogue.json: the header facts, sub-title, category list and footer are
// written into the page at build time with the same text app.js sets after loading, so nothing moves when it
// loads. The first screen of icons is drawn with the package's own renderer in the default settings, and
// app.js replaces it on its first render. Fails closed if a marker in index.html changes.
const { toSvg } = await import(pathToFileURL(path.join(DIST, 'esm/core/render.js')).href);
const { header, footer, THEME_SCRIPT } = await import(pathToFileURL(path.join(SHARED, 'layout.mjs')).href);
const { frameworkTabs } = await import(pathToFileURL(path.join(SHARED, 'components.mjs')).href);
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
const nodes = (ps) => ps.map((p) => (typeof p === 'string' ? ['path', { d: p }] : ['path', { d: p[0], ...p[1] }]));
const cnt = catalogue.counts,
  dt = catalogue.duotone;
const facts = [
  [cnt.outline, 'outline'],
  [dt.eligible, 'duotone'],
  [cnt.filled, 'filled'],
  [cnt.dxbmarkCore, 'Core'],
]
  .map(([n, l]) => `<span><b>${Number(n).toLocaleString('en-GB')}</b>${l}</span>`)
  .join('');
const sub = `Every icon in <code>@dxbmark/icons ${esc(catalogue.version)}</code>, built from Tabler Icons ${esc(catalogue.tabler)}. Local data, no network calls.`;
const foot = esc(
  `Tabler Icons ${catalogue.tabler} is MIT licensed (Copyright (c) 2020-2026 Pawel Kuna). Brand icons show third-party trademarks and are not recoloured. Duotone roles: ${dt.twoColour.toLocaleString('en-GB')} two-colour, ${dt.tintOnly} tint, ${dt.singleColourAlternative} single-colour alternative. Support: support@dxbmark.com. General enquiries: info@dxbmark.com.`,
);
const options =
  '<option value="">All categories</option><option value="DXBMARK Core">DXBMARK Core</option>' +
  cats.map((x) => `<option>${esc(x)}</option>`).join('');
const FIRST = 176; // 16 columns by 11 rows: more than one desktop screen at the default 32 px size
const first = [];
for (const [name, , , ps, , fl] of catalogue.icons) {
  if (first.length >= FIRST) break;
  first.push([name, { id: name, o: nodes(ps) }, 'outline']);
  if (fl && first.length < FIRST) first.push([name + '-filled', { id: name + '-filled', fl: nodes(fl) }, 'filled']);
}
const svgOpts = {
  size: 32,
  strokeWidth: 2,
  color: '#0A1F46',
  primaryColor: '#0A1F46',
  secondaryColor: '#F97E1B',
  quiet: true,
};
const cells = first
  .map(
    ([name, data, variant]) =>
      `<div class="cell"><span class="glyph">${toSvg(data, { ...svgOpts, variant })}</span><span class="nm">${esc(name)}</span></div>`,
  )
  .join('');
// The three option groups in the tools row, in the default state app.js starts from (seg() in app.js).
// Drawn at build time so the row does not grow when app.js runs; disabled until app.js replaces them.
// Keep these lists in step with COLLS, PRESETS and BGS in explorer/src/app.js.
const segButtons = (list, current) =>
  list
    .map(
      ([v, l]) =>
        `<button type="button" role="radio" data-v="${esc(v)}" aria-checked="${v === current}" disabled>${esc(l)}</button>`,
    )
    .join('');
const COLLS = [
  ['all', 'All'],
  ['outline', 'Technology Outline'],
  ['duotone', 'Premium Duotone'],
  ['filled', 'Filled'],
  ['core', 'DXBMARK Core'],
  ['lucide', 'Lucide names'],
];
const PRESETS = [
  ['brand', 'Brand'],
  ['mono', 'Mono'],
  ['custom', 'Custom'],
];
const BGS = [
  ['light', 'Light'],
  ['dark', 'Dark'],
];
let html = fs.readFileSync(path.join(ROOT, 'explorer/src/index.html'), 'utf8');
const put = (from, to, label) => (html = replaceOnce(html, from, to, label));
put(
  '<div class="facts" id="facts" aria-live="polite"></div>',
  `<div class="facts" id="facts" aria-live="polite">${facts}</div>`,
  'explorer facts',
);
put(
  '<p id="sub">Every icon in <code>@dxbmark/icons</code>, from local data.</p>',
  `<p id="sub">${sub}</p>`,
  'explorer sub-title',
);
put('<option value="">All categories</option>', options, 'explorer categories');
put(
  '<div class="seg vseg" role="radiogroup" aria-label="Collection" id="coll"></div>',
  `<div class="seg vseg" role="radiogroup" aria-label="Collection" id="coll">${segButtons(COLLS, 'all')}</div>`,
  'explorer collections',
);
put(
  '<div class="seg" role="radiogroup" aria-label="Colour preset" id="preset"></div>',
  `<div class="seg" role="radiogroup" aria-label="Colour preset" id="preset">${segButtons(PRESETS, 'brand')}</div>`,
  'explorer colour presets',
);
put(
  '<div class="seg" role="radiogroup" aria-label="Background" id="bg"></div>',
  `<div class="seg" role="radiogroup" aria-label="Background" id="bg">${segButtons(BGS, 'light')}</div>`,
  'explorer backgrounds',
);
put(
  '<div class="seg" role="radiogroup" aria-label="Preview background" id="ibg"></div>',
  `<div class="seg" role="radiogroup" aria-label="Preview background" id="ibg">${segButtons(BGS, 'light')}</div>`,
  'explorer inspector backgrounds',
);
put(
  '<div id="grid" role="grid" aria-label="Icons" aria-rowcount="0"></div>',
  `<div id="grid" class="pre" role="grid" aria-label="Icons" aria-rowcount="0" aria-hidden="true">${cells}</div>`,
  'explorer first screen',
);
// Canonical address (always https), social card, shared header and footer, framework tabs and interface icons, all
// written at build time. Icons are drawn by the package renderer.
const siteRoot = canonicalFrom(process.env.SITE_ORIGIN, process.env.SITE_BASE_PATH);
const canonical = siteRoot + 'explorer/';
put(
  '<!-- canonical -->',
  `<link rel="canonical" href="${esc(canonical)}" />\n    <meta property="og:url" content="${esc(canonical)}" />\n    <meta property="og:image" content="${esc(siteRoot + 'social-preview.png')}" />\n    <meta property="og:image:alt" content="DXBMARK Icons: Technology Outline and Premium Duotone icons in one package" />`,
  'explorer canonical',
);
const uiIcon = async (name, size = 18) => {
  const file =
    'icon' +
    name
      .split('-')
      .map((w) => w[0].toUpperCase() + w.slice(1))
      .join('') +
    '.js';
  const p = path.join(DIST, 'esm/data', file);
  if (!fs.existsSync(p)) throw new Error(`interface icon ${name} is missing (${file})`);
  return toSvg((await import(pathToFileURL(p).href)).default, { size, quiet: true });
};
put('<!-- theme-script -->', THEME_SCRIPT, 'explorer theme script');
put(
  '<!-- header -->',
  header({ base: '../', current: 'explorer', moon: await uiIcon('moon'), sun: await uiIcon('sun') }),
  'explorer header',
);
put('<!-- footer -->', footer({ base: '../', note: foot }), 'explorer footer');
put('<!-- framework-tabs -->', frameworkTabs('xfw', { label: 'Framework' }), 'explorer framework tabs');
for (const m of [...html.matchAll(/<span([^>]*) data-build-icon="([a-z-]+)"><\/span\s*>/g)])
  put(m[0], `<span${m[1]} aria-hidden="true">${await uiIcon(m[2])}</span>`, 'explorer icon ' + m[2]);
fs.writeFileSync(path.join(OUTDIR, 'index.html'), html);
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
