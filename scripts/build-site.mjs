// Builds the DXBMARK Icons website landing page from website/ (approved INDEX design) and the generated package.
// node scripts/build-site.mjs <outDir>. Run after explorer/build.mjs: the page reuses the Explorer's catalogue.json,
// render.js and font, so the site carries one copy of the icon data.
// Optional env: SITE_ORIGIN and SITE_BASE_PATH (GitHub Pages outputs). The canonical address is always https.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build as esbuild } from 'esbuild';
import { toSvg, DXBMARK_NAVY, DXBMARK_ORANGE } from '../package/dist/esm/core/render.js';
import { canonicalFrom } from './lib/site-url.mjs';
import { releaseStatus, readRecord, buildCommit } from './lib/release-info.mjs';
import { faqToHtml, faqToJsonLd, jsonForScript } from './lib/structured-data.mjs';
import { FAQ } from '../website/faq.mjs';
import { pngSize } from './lib/png-size.mjs';

const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const OUT = path.resolve(process.argv[2] || path.join(ROOT, 'site'));
const SRC = path.join(ROOT, 'website');
const DIST = path.join(ROOT, 'package/dist');
const meta = JSON.parse(fs.readFileSync(path.join(DIST, 'metadata/icons.json'), 'utf8'));
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package/package.json'), 'utf8'));
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
const fmt = (n) => Number(n).toLocaleString('en-GB');

const canonical = canonicalFrom(process.env.SITE_ORIGIN, process.env.SITE_BASE_PATH);

// ---- facts, all derived from package data. Fails closed if the data disagrees with itself.
const c = meta.counts;
const du = meta.duotone;
const filledIcons = meta.icons.filter((i) => i.filled).length;
const entries = meta.icons.length + filledIcons + meta.dxbmark.length;
const check = (ok, what) => {
  if (!ok) throw new Error('build-site: data check failed: ' + what);
};
check(meta.icons.length === c.outline, 'outline count');
check(filledIcons === c.filled, 'every filled icon has an outline base');
check(meta.dxbmark.length === c.dxbmarkCore, 'Core count');
check(entries === c.dataExports, 'catalogue entries = data exports');
check(du.twoColour + du.tintOnly + du.singleColourAlternative === du.eligible, 'duotone classes add up');
check(meta.lucide.length * 2 === c.lucideNames, 'Lucide names = 2 per record');
const lucideBy = (m) => meta.lucide.filter((l) => l.match === m).length;
const facts = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/readme-assets/release-facts.json'), 'utf8'));
const status = (name) => facts.frameworks.find((f) => f.name.startsWith(name))?.status || '';
// Publication status comes only from the verified registry record (scripts/lib/release-info.mjs). Without
// a confirmed record for this exact version the page states the version and claims nothing about npm.
const release = releaseStatus(readRecord(ROOT), pkg.version);
const live = release.state === 'published';
const commit = buildCommit(ROOT);

// ---- icon drawing at build time, with the package renderer (same output as the browser draws later).
const pascal = (n) =>
  n
    .split('-')
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join('');
const dataCache = new Map();
async function iconData(id) {
  if (dataCache.has(id)) return dataCache.get(id);
  const core = meta.dxbmark.find((d) => d.id === id);
  const file = core ? `${core.data}.js` : id.endsWith('-filled') ? `icon${pascal(id.slice(0, -7))}Filled.js` : `icon${pascal(id)}.js`;
  const p = path.join(DIST, 'esm/data', file);
  check(fs.existsSync(p), `icon "${id}" exists (${file})`);
  const d = (await import(p)).default;
  dataCache.set(id, d);
  return d;
} // prettier-ignore
const draw = async (id, size, variant) =>
  toSvg(await iconData(id), {
    size,
    variant,
    color: 'currentColor',
    primaryColor: 'currentColor',
    secondaryColor: DXBMARK_ORANGE,
    quiet: true,
  });
// Fills every <span data-icon="id" data-size="n" data-style="variant"></span> and data-strip list in the template.
async function fillIcons(html) {
  const spans = [...html.matchAll(/<span([^>]*?) data-icon="([^"]+)"([^>]*)><\/span>/g)];
  for (const m of spans) {
    const attrs = m[1] + m[3];
    const size = Number(/data-size="(\d+)"/.exec(attrs)?.[1] || 20);
    const variant = /data-style="([a-z]+)"/.exec(attrs)?.[1];
    html = html.replace(m[0], `<span${m[1]} data-icon="${m[2]}"${m[3]} aria-hidden="true">${await draw(m[2], size, variant)}</span>`);
  }
  for (const m of [...html.matchAll(/<div([^>]*) data-strip="([^"]+)"([^>]*)><\/div>/g)]) {
    const attrs = m[1] + m[3];
    const size = Number(/data-size="(\d+)"/.exec(attrs)?.[1] || 26);
    const variant = /data-style="([a-z]+)"/.exec(attrs)?.[1];
    let inner = '';
    for (const id of m[2].split(',')) inner += `<span title="${esc(id)}">${await draw(id, size, variant)}</span>`;
    html = html.replace(m[0], `<div${m[1]} data-strip="${m[2]}"${m[3]} aria-hidden="true">${inner}</div>`);
  }
  return html;
} // prettier-ignore

// ---- library first page: the same tiles app.js draws for "All, Featured" (the featured list fills page one).
const FEATURED = [
  'dx-cloud-infrastructure', 'dx-ai-agents', 'dx-software-development', 'dx-cybersecurity', 'dx-databases',
  'dx-dev-ops', 'dx-system-architecture', 'dx-business-automation', 'server', 'cloud', 'database', 'shield-check',
  'code', 'terminal', 'search', 'adjustments', 'rocket', 'world', 'device-desktop', 'layout-dashboard', 'network',
  'cube', 'git-branch', 'chart-bar', 'bolt', 'package', 'mail', 'bell', 'calendar', 'user', 'settings', 'lock',
  'file-code', 'device-mobile', 'heart', 'star',
]; // prettier-ignore
const PAGE = 36;
const labelOf = (id) => meta.dxbmark.find((d) => d.id === id)?.label || id.replaceAll('-', ' ');
const SELECTED = 'dx-cloud-infrastructure';
let gridFirst = '';
for (const id of FEATURED.slice(0, PAGE)) {
  const d = await iconData(id);
  const variant = id.startsWith('dx-') ? 'duotone' : d.o ? 'outline' : 'filled';
  gridFirst += `<button type="button" class="icon-tile" data-id="${id}" aria-pressed="${id === SELECTED}" title="${esc(labelOf(id))}">${await draw(id, 28, variant)}<span class="tile-name">${id}</span></button>`;
} // prettier-ignore
const sel = meta.dxbmark.find((d) => d.id === SELECTED);
const selSvg = toSvg(await iconData(SELECTED), {
  size: 72,
  stroke: 2,
  variant: 'duotone',
  color: DXBMARK_NAVY,
  primaryColor: DXBMARK_NAVY,
  secondaryColor: DXBMARK_ORANGE,
  quiet: true,
});
const selVariants = sel.variants
  .map((v) => `<button type="button" data-variant="${v}" aria-pressed="${v === 'duotone'}">${v[0].toUpperCase() + v.slice(1)}</button>`)
  .join(''); // prettier-ignore

// ---- categories and the six Core domains
const coreDomains = [...new Set(meta.dxbmark.map((d) => d.category))];
const categories = [...new Set([...meta.icons.map((i) => i.category), ...coreDomains])].sort();
const categoryOptions = categories.map((x) => `<option value="${esc(x)}">${esc(x)}</option>`).join('');
let domains = '';
for (const [i, name] of coreDomains.entries()) {
  const members = meta.dxbmark.filter((d) => d.category === name);
  let glyphs = '';
  for (const d of members) glyphs += `<span title="${esc(d.label)}">${await draw(d.id, 25, 'duotone')}</span>`;
  domains += `<button type="button" class="domain" data-domain="${esc(name)}" data-reveal><span><span class="domain-num">${String(i + 1).padStart(2, '0')}</span><br><strong>${esc(name)}</strong></span><span class="domain-glyphs" aria-hidden="true">${glyphs}</span><span class="mono muted">${String(members.length).padStart(2, '0')} →</span></button>`;
} // prettier-ignore

// ---- framework examples (reviewed in PR #10; statuses from scripts/readme-assets/release-facts.json)
const fw = [
  [
    'react',
    'React',
    'brand-react',
    status('React 19'),
    `import { IconServerCog, IconDxManagedHosting } from '${pkg.name}';

export function Status() {
  return (
    <>
      <IconServerCog size={20} />
      <IconDxManagedHosting variant="duotone" title="Managed hosting" />
    </>
  );
}`,
  ],
  [
    'next',
    'Next.js',
    'brand-nextjs',
    status('Next.js'),
    `// Icons render in Server Components. Set defaults in a Client Component:
'use client';
import { IconProvider } from '${pkg.name}';

export function Icons({ children }) {
  return <IconProvider value={{ variant: 'duotone', size: 20 }}>{children}</IconProvider>;
}`,
  ],
  [
    'vue',
    'Vue and Nuxt',
    'brand-vue',
    `${status('Vue 3.5')}. Nuxt: ${status('Nuxt')}`,
    `<script setup>
import { DxIcon } from '${pkg.name}/vue';
import { iconServerCog } from '${pkg.name}/data';
</script>

<template>
  <DxIcon :icon="iconServerCog" variant="duotone" :size="24" />
</template>`,
  ],
  [
    'svelte',
    'Svelte',
    'brand-svelte',
    status('Svelte'),
    `<script>
  import { DxIcon } from '${pkg.name}/svelte';
  import { iconServerCog } from '${pkg.name}/data';
</script>

<DxIcon icon={iconServerCog} variant="duotone" size={24} />`,
  ],
  [
    'solid',
    'SolidJS',
    'brand-solidjs',
    status('SolidJS'),
    `import { DxIcon } from '${pkg.name}/solid';
import { iconServerCog } from '${pkg.name}/data';

<DxIcon icon={iconServerCog} variant="duotone" size={24} />;`,
  ],
  [
    'preact',
    'Preact',
    'code',
    status('Preact'),
    `import { DxIcon } from '${pkg.name}/preact';
import { iconServerCog } from '${pkg.name}/data';

<DxIcon icon={iconServerCog} variant="duotone" size={24} />;`,
  ],
  [
    'astro',
    'Astro',
    'brand-astro',
    status('Astro'),
    `---
import DxIcon from '${pkg.name}/astro';
import { iconHome } from '${pkg.name}/data';
---
<DxIcon icon={iconHome} variant="duotone" size={32} title="Home" />`,
  ],
  [
    'element',
    'Web Component and Angular',
    'brand-angular',
    `${status('Web Component')}. Angular: ${status('Angular')}`,
    `import { registerIcons, defineDxIcon } from '${pkg.name}/element';
import { iconHome, iconDxCybersecurity } from '${pkg.name}/data';

registerIcons({ iconHome, iconDxCybersecurity }); // only these are bundled
defineDxIcon();

// <dx-icon name="home" size="32" label="Home"></dx-icon>
// <dx-icon name="dx-cybersecurity" variant="duotone"></dx-icon>`,
  ],
  [
    'html',
    'HTML and sprites',
    'brand-html5',
    status('HTML'),
    `<!-- Copy node_modules/${pkg.name}/dist/sprite/tabler-outline.svg into your public assets -->
<svg width="24" height="24" aria-hidden="true">
  <use href="/icons/tabler-outline.svg#tabler-server"></use>
</svg>

<!-- Or use a single file: dist/svg/outline/server.svg -->
<img src="/icons/server.svg" width="24" height="24" alt="">`,
  ],
  [
    'server',
    'SVG strings',
    'file-code',
    'Framework-free. Works in Node.js, edge functions, PHP templates fed from a build step and e-mail generators.',
    `import { toSvg } from '${pkg.name}/svg-string';
import { iconHome } from '${pkg.name}/data';

const html = toSvg(iconHome, { size: 32, variant: 'duotone', title: 'Home' });`,
  ],
];

const FILES = {
  react: 'App.tsx',
  next: 'app/icons.tsx',
  vue: 'App.vue',
  svelte: 'App.svelte',
  solid: 'App.tsx',
  preact: 'App.tsx',
  astro: 'index.astro',
  element: 'main.ts',
  html: 'index.html',
  server: 'render.mjs',
};
let fwTabs = '';
let fwPanels = '';
// Short tab labels, as in the approved design.
const SHORT = { vue: 'Vue / Nuxt', element: 'Web / Angular', html: 'HTML', server: 'SVG' };
for (const [i, [id, label, , note, code]] of fw.entries()) {
  const on = i === 0;
  fwTabs += `<button type="button" role="tab" id="tab-${id}" aria-controls="panel-${id}" aria-selected="${on}" tabindex="${on ? 0 : -1}" data-file="${esc(FILES[id])}">${esc(SHORT[id] || label)}</button>`;
  fwPanels += `<div role="tabpanel" id="panel-${id}" aria-labelledby="tab-${id}"${on ? '' : ' hidden'}><pre tabindex="0"><code>${esc(code)}</code></pre><p class="small"><span data-icon="circle-check" data-size="16"></span><span>${esc(note)}</span></p></div>`;
} // prettier-ignore

// ---- page
const values = {
  version: esc(pkg.version),
  releaseState: live ? 'is live.' : '',
  releaseNote: live ? 'Open source, ready to install.' : 'Release notes and status on GitHub.',
  tabler: esc(meta.upstream.version),
  entries: fmt(entries),
  distinct: fmt(meta.icons.length + meta.dxbmark.length),
  outline: fmt(c.outline),
  duotone: fmt(du.eligible),
  twoColour: fmt(du.twoColour),
  tint: fmt(du.tintOnly),
  single: fmt(du.singleColourAlternative),
  filled: fmt(c.filled),
  core: fmt(c.dxbmarkCore),
  lucideNames: fmt(c.lucideNames),
  lucideRecords: fmt(meta.lucide.length),
  lucideExact: fmt(lucideBy('exact')),
  lucideSemantic: fmt(lucideBy('semantic')),
  lucideApprox: fmt(lucideBy('approximate')),
  lucideCustom: fmt(lucideBy('custom')),
  pages: fmt(Math.ceil(entries / PAGE)),
  categoryOptions,
  gridFirst,
  coreDomains: domains,
  selCategory: esc(sel.category),
  selId: SELECTED,
  selSvg,
  selVariants,
  selComponent: esc(sel.component),
  fwFirstFile: esc(FILES[fw[0][0]]),
  fwTabs,
  fwPanels,
};
// The FAQ is generated from website/faq.mjs, the same source as its structured data below.
values.faq = faqToHtml(FAQ, values);
let body = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8');
body = body.replace(/\{\{(\w+)\}\}/g, (_, k) => {
  check(k in values, `template value {{${k}}}`);
  return values[k];
});
body = await fillIcons(body);
check(
  !/\{\{\w+\}\}|data:image|DESIGN REVIEW|noindex/i.test(body),
  'no placeholders, inline images or review markers left',
);

const description = `${fmt(c.outline)} outline and ${fmt(c.filled)} filled icons from Tabler, ${fmt(du.eligible)} Premium Duotone styles and ${fmt(c.dxbmarkCore)} DXBMARK Core service icons, in one MIT package for React, Vue, Svelte, Angular and HTML.`;
const faqs = faqToJsonLd(FAQ, values);
const ld = [
  {
    '@context': 'https://schema.org',
    '@type': 'SoftwareSourceCode',
    name: 'DXBMARK Icons',
    alternateName: pkg.name,
    description: pkg.description,
    url: canonical,
    codeRepository: 'https://github.com/DXBMARK/icons',
    programmingLanguage: ['JavaScript', 'TypeScript'],
    runtimePlatform: 'Node.js, web browsers',
    license: 'https://opensource.org/licenses/MIT',
    version: pkg.version,
    author: { '@type': 'Organization', name: 'DXBMARK LLC', url: 'https://www.dxbmark.com' },
    isBasedOn: {
      '@type': 'SoftwareSourceCode',
      name: 'Tabler Icons',
      codeRepository: 'https://github.com/tabler/tabler-icons',
      license: 'https://opensource.org/licenses/MIT',
    },
  },
  { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs },
];
// Social card size comes from the image itself, so the metadata cannot drift from the asset.
const SOCIAL = path.join(ROOT, '.github/assets/social-preview.png');
const social = pngSize(fs.readFileSync(SOCIAL));
check(
  social.width >= 1200 && social.width === social.height * 2,
  `social card is 2:1 and at least 1200 px wide (${social.width}x${social.height})`,
);
const head = `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>DXBMARK Icons: open-source icon library for React, Vue, Svelte and HTML</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="${DXBMARK_NAVY}">
<meta name="dxbmark:build" content="${esc(commit)}">
<link rel="canonical" href="${esc(canonical)}">
<link rel="icon" href="favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="assets/favicon-32.png">
<link rel="icon" type="image/png" sizes="16x16" href="assets/favicon-16.png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:title" content="DXBMARK Icons">
<meta property="og:type" content="website">
<meta property="og:site_name" content="DXBMARK Icons">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${esc(canonical + 'social-preview.png')}">
<meta property="og:image:width" content="${social.width}"><meta property="og:image:height" content="${social.height}">
<meta property="og:image:alt" content="DXBMARK Icons: Technology Outline and Premium Duotone icons in one package">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${jsonForScript(ld)}</script>
<script>try{if(localStorage.getItem('dx-theme')==='dark')document.documentElement.dataset.theme='dark'}catch(e){}</script>
<link rel="preload" href="explorer/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/style.css">
<link rel="modulepreload" href="explorer/render.js">
<script type="module" src="assets/app.js"></script>`;
const html = `<!doctype html>
<html lang="en-GB" data-theme="light">
<head>
${head}
</head>
${body}
</body>
</html>
`;

// ---- write
check(fs.existsSync(path.join(OUT, 'explorer/catalogue.json')), 'run explorer/build.mjs first (shared catalogue)');
fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'index.html'), html);
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
// Build identity, separate from the package version. Publication status is the verified record's, or unknown.
fs.writeFileSync(
  path.join(OUT, 'build.json'),
  JSON.stringify(
    {
      commit,
      packageVersion: pkg.version,
      npm: { state: release.state, latest: release.latest ?? null, integrity: release.integrity ?? null },
      canonical,
    },
    null,
    2,
  ) + '\n',
);
fs.copyFileSync(path.join(SRC, 'style.css'), path.join(OUT, 'assets/style.css'));
fs.copyFileSync(path.join(SRC, 'app.js'), path.join(OUT, 'assets/app.js'));
for (const [from, to] of [
  ['favicon.ico', 'favicon.ico'],
  ['apple-touch-icon.png', 'apple-touch-icon.png'],
  ['favicon-16.png', 'assets/favicon-16.png'],
  ['favicon-32.png', 'assets/favicon-32.png'],
  ['dxbmark-horizontal-light.webp', 'assets/dxbmark-horizontal-light.webp'],
  ['dxbmark-horizontal-dark.webp', 'assets/dxbmark-horizontal-dark.webp'],
])
  fs.copyFileSync(path.join(SRC, 'brand', from), path.join(OUT, to));
fs.copyFileSync(SOCIAL, path.join(OUT, 'social-preview.png'));
// Motion (MIT, motion.dev), bundled from the pinned devDependency. Website only: the npm package is unaffected.
const motionPkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules/motion/package.json'), 'utf8'));
await esbuild({
  entryPoints: [path.join(SRC, 'motion.js')],
  bundle: true,
  format: 'esm',
  minify: true,
  target: 'es2020',
  outfile: path.join(OUT, 'assets/motion.js'),
  banner: { js: `/*! Motion ${motionPkg.version} | MIT License | Copyright (c) 2024 Motion B.V. | https://motion.dev | licence: motion-LICENSE.md */` },
  legalComments: 'none',
  logLevel: 'error',
}); // prettier-ignore
fs.copyFileSync(path.join(ROOT, 'node_modules/motion/LICENSE.md'), path.join(OUT, 'assets/motion-LICENSE.md'));
// The old landing kept its own font copy in fonts/. The page now uses explorer/fonts; keep the old path for
// anyone who linked to it.
fs.mkdirSync(path.join(OUT, 'fonts'), { recursive: true });
for (const f of ['inter-latin-wght-normal.woff2', 'OFL.txt'])
  fs.copyFileSync(path.join(OUT, 'explorer/fonts', f), path.join(OUT, 'fonts', f));
// robots.txt only takes effect at a host root, so it applies on the custom domain.
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(
  path.join(OUT, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', 'explorer/'].map((p) => `  <url><loc>${esc(canonical + p)}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`,
);
fs.writeFileSync(
  path.join(OUT, 'robots.txt'),
  `User-agent: *\nAllow: /\nDisallow: /storybook/iframe.html\nSitemap: ${canonical}sitemap.xml\n`,
);
console.log(
  'landing page ->',
  path.join(OUT, 'index.html'),
  (html.length / 1024).toFixed(1) + ' KB,',
  (fs.statSync(path.join(OUT, 'assets/motion.js')).size / 1024).toFixed(1) + ' KB motion,',
  entries,
  'entries, canonical',
  canonical,
);
