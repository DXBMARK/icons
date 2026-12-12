// Writes the landing page of the documentation site: site/index.html.
// Run after the package build. Links are relative, so the site works under /icons/ (github.io) and at a domain root.
// Optional env: SITE_ORIGIN (e.g. https://dxbmark.github.io) and SITE_BASE_PATH (e.g. /icons, or empty) for the canonical URL.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { toSvg, DXBMARK_NAVY, DXBMARK_ORANGE } from '../package/dist/esm/core/render.js';

const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const OUT = path.resolve(process.argv[2] || path.join(ROOT, 'site'));
const DIST = path.join(ROOT, 'package/dist');
const meta = JSON.parse(fs.readFileSync(path.join(DIST, 'metadata/icons.json'), 'utf8'));
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package/package.json'), 'utf8'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fmt = (n) => n.toLocaleString('en-GB');

const origin = (process.env.SITE_ORIGIN || '').replace(/\/$/, '');
const base = (process.env.SITE_BASE_PATH || '').replace(/\/$/, '');
const canonical = origin ? `${origin}${base}/` : '';

const load = async (file) => (await import(path.join(DIST, 'esm/data', file))).default;
const coreIds = [
  'AiAgents',
  'ManagedHosting',
  'Containers',
  'Networking',
  'CloudInfrastructure',
  'Databases',
  'Cybersecurity',
  'SoftwareDevelopment',
  'BusinessAnalytics',
  'Maintenance',
  'TechnicalSupport',
  'Dashboards',
];
const coreIcons = [];
for (const id of coreIds) {
  const f = `iconDx${id}.js`;
  if (fs.existsSync(path.join(DIST, 'esm/data', f)))
    coreIcons.push([id.replace(/([a-z])([A-Z])/g, '$1 $2'), await load(f)]);
}
const pairs = [
  'server-2',
  'cloud-upload',
  'database',
  'shield-lock',
  'code',
  'chart-bar',
  'robot',
  'world',
  'lock',
  'settings',
  'mail',
  'calendar',
];
const pairIcons = [];
for (const n of pairs) {
  const f =
    'icon' +
    n
      .split('-')
      .map((w) => w[0].toUpperCase() + w.slice(1))
      .join('') +
    '.js';
  if (fs.existsSync(path.join(DIST, 'esm/data', f))) pairIcons.push([n, await load(f)]);
}

const c = meta.counts;
// Structured data: describes the open-source project, not a product for sale.
const ld = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareSourceCode',
  name: 'DXBMARK Icons',
  alternateName: pkg.name,
  description: pkg.description,
  codeRepository: 'https://github.com/DXBMARK/icons',
  programmingLanguage: ['JavaScript', 'TypeScript'],
  runtimePlatform: 'Node.js, web browsers',
  license: 'https://opensource.org/licenses/MIT',
  version: pkg.version,
  ...(canonical ? { url: canonical } : {}),
  author: { '@type': 'Organization', name: 'DXBMARK LLC', url: 'https://www.dxbmark.com' },
  isBasedOn: {
    '@type': 'SoftwareSourceCode',
    name: 'Tabler Icons',
    codeRepository: 'https://github.com/tabler/tabler-icons',
    license: 'https://opensource.org/licenses/MIT',
  },
};
const faq = [
  [
    'How do I install DXBMARK Icons?',
    `Run <code>npm install ${esc(pkg.name)}</code>. It is one package with no runtime dependencies. Framework packages such as React or Vue are optional peers, used only by their adapters.`,
  ],
  [
    'Do I also need Tabler Icons or Lucide installed?',
    'No. The Tabler artwork is generated into the package at build time, and the Lucide compatibility names point to icons inside the package.',
  ],
  [
    'What licence does it use?',
    'MIT, for the code, the generated icons, the DXBMARK Core artwork and the duotone colour roles. The original Tabler icon geometry is MIT, copyright Paweł Kuna. The DXBMARK name and company logo are not covered.',
  ],
  [
    'How do I move from Lucide?',
    'Change the import to <code>@dxbmark/icons/lucide-compat</code>. The same component names keep working, and the migration guide lists every mapping.',
  ],
  [
    'Does importing one icon load the whole catalogue?',
    'No. Every icon is its own ES module, so bundlers include only the icons you import. Each icon can also be imported by path, for example <code>@dxbmark/icons/icons/IconHome</code>.',
  ],
  [
    'Are the icons accessible?',
    'Icons are hidden from assistive technology by default. Pass a <code>title</code> or <code>aria-label</code> to give an icon an accessible name and <code>role="img"</code>.',
  ],
];
const faqHtml = faq.map(([q, a]) => `<div class="qa"><h3>${esc(q)}</h3><p>${a}</p></div>`).join('');
const svg = (icon, o) => toSvg(icon, { quiet: true, ...o });
const coreGrid = coreIcons
  .map(
    ([label, ic]) =>
      `<figure class="tile">${svg(ic, { size: 40, variant: 'duotone', primaryColor: DXBMARK_NAVY, secondaryColor: DXBMARK_ORANGE })}<figcaption>${esc(label)}</figcaption></figure>`,
  )
  .join('');
const compare = pairIcons
  .map(
    ([n, ic]) =>
      `<div class="pair" title="${esc(n)}">${svg(ic, { size: 28, variant: 'outline', color: DXBMARK_NAVY })}${svg(ic, { size: 28, variant: 'duotone', primaryColor: DXBMARK_NAVY, secondaryColor: DXBMARK_ORANGE })}</div>`,
  )
  .join('');

const html = `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>DXBMARK Icons: open-source React, Vue and SVG icon library</title>
<meta name="description" content="${fmt(c.outline)} outline and ${fmt(c.filled)} filled icons from Tabler, Premium Duotone colour roles and DXBMARK Core, in one MIT package for React, Vue, Svelte, Angular and HTML.">
${canonical ? `<link rel="canonical" href="${esc(canonical)}">\n<meta property="og:url" content="${esc(canonical)}">` : ''}
<meta property="og:title" content="DXBMARK Icons">
<meta property="og:type" content="website">
<meta property="og:site_name" content="DXBMARK Icons">
<meta property="og:image" content="${esc((canonical || '') + 'social-preview.png')}">
<meta property="og:image:width" content="1280"><meta property="og:image:height" content="640">
<meta property="og:image:alt" content="DXBMARK Icons: Technology Outline and Premium Duotone icons in one package">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
<meta property="og:description" content="Technology Outline and Premium Duotone icons for React, Vue, Svelte, Solid, Preact, Astro, Web Components and plain HTML.">
<style>@font-face{font-family:"Inter";font-style:normal;font-weight:100 900;font-display:swap;src:url("fonts/inter-latin-wght-normal.woff2") format("woff2")}</style>
<style>
:root{--navy:${DXBMARK_NAVY};--orange:${DXBMARK_ORANGE};--ink:#0f172a;--muted:#4b5b76;--line:#e3e8f1;--bg:#f6f8fc}
*{box-sizing:border-box}body{margin:0;font-family:Inter,system-ui,sans-serif;color:var(--ink);background:#fff;line-height:1.55}
a{color:var(--navy)}a:focus-visible,button:focus-visible{outline:3px solid var(--orange);outline-offset:2px}
.wrap{max-width:1080px;margin:0 auto;padding:0 24px}
header.top{background:var(--navy);color:#fff}header.top .wrap{display:flex;align-items:center;justify-content:space-between;height:64px}
.brand{font-weight:800;letter-spacing:.02em;color:#fff;text-decoration:none}.brand span{color:var(--orange)}
nav a{color:#c7d2e6;text-decoration:none;margin-left:20px;font-weight:500}nav a:hover{color:#fff}
.hero{background:var(--navy);color:#fff;padding:56px 0 72px}.hero h1{font-size:clamp(32px,5vw,52px);line-height:1.1;margin:0 0 16px;font-weight:800}
.hero p{color:#c7d2e6;font-size:18px;max-width:640px;margin:0 0 28px}
.cta{display:flex;flex-wrap:wrap;gap:12px}.btn{display:inline-block;padding:12px 20px;border-radius:10px;font-weight:600;text-decoration:none}
.btn.primary{background:var(--orange);color:var(--navy)}.btn.ghost{border:1px solid #3b4f78;color:#fff}
.install{margin-top:28px;display:inline-flex;align-items:center;gap:10px;background:#0d2756;border:1px solid #233f74;border-radius:10px;padding:10px 14px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:#fff}
.install button{background:transparent;border:1px solid #3b4f78;color:#c7d2e6;border-radius:6px;padding:4px 10px;font:inherit;font-size:13px;cursor:pointer}
section{padding:56px 0}.faq{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:20px 32px}.qa h3{font-size:17px;margin:0 0 6px}.qa p{margin:0;color:var(--muted)}section.alt{background:var(--bg)}h2{font-size:28px;margin:0 0 8px}.lead{color:var(--muted);margin:0 0 28px;max-width:720px}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:16px}.stat{border:1px solid var(--line);border-radius:12px;padding:18px;background:#fff}
.stat b{display:block;font-size:28px;color:var(--navy)}.stat span{color:var(--muted);font-size:14px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}.tile{margin:0;background:#fff;border:1px solid var(--line);border-radius:12px;padding:18px;text-align:center}
.tile figcaption{font-size:13px;color:var(--muted);margin-top:10px}
.pairs{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:12px}.pair{display:flex;justify-content:center;gap:12px;background:#fff;border:1px solid var(--line);border-radius:10px;padding:14px}
pre{background:var(--navy);color:#e8eefa;border-radius:12px;padding:18px;overflow:auto;font-size:14px}code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace}
.cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:24px}
.links{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}.links a{display:block;border:1px solid var(--line);border-radius:12px;padding:18px;text-decoration:none;background:#fff}
.links a b{display:block;color:var(--navy)}.links a span{color:var(--muted);font-size:14px}
footer{border-top:1px solid var(--line);padding:28px 0;color:var(--muted);font-size:14px}
</style>
</head>
<body>
<header class="top"><div class="wrap"><a class="brand" href="./">DXBMARK <span>Icons</span></a>
<nav aria-label="Main"><a href="explorer/">Explorer</a><a href="storybook/">Storybook</a><a href="https://github.com/DXBMARK/icons/tree/main/docs">Docs</a><a href="https://github.com/DXBMARK/icons">GitHub</a></nav></div></header>
<main>
<div class="hero"><div class="wrap">
<h1>Icons for products that build, scale and run.</h1>
<p>${fmt(c.reactComponents)} icon components in two styles: Technology Outline for application interfaces and Premium Duotone for websites and marketing. One package, no runtime dependencies, adapters for the frameworks you use.</p>
<div class="cta"><a class="btn primary" href="explorer/">Browse all icons</a><a class="btn ghost" href="https://github.com/DXBMARK/icons">View on GitHub</a></div>
<div class="install"><code id="cmd">npm install ${esc(pkg.name)}</code><button type="button" data-copy="cmd">Copy</button></div>
</div></div>
<section><div class="wrap">
<h2>What is inside</h2><p class="lead">Built from Tabler Icons ${esc(meta.upstream.version)} with DXBMARK colour roles applied by a reviewed rule engine and manual overrides.</p>
<div class="stats">
<div class="stat"><b>${fmt(c.outline)}</b><span>outline icons</span></div>
<div class="stat"><b>${fmt(meta.duotone.twoColour)}</b><span>two-colour Premium Duotone icons (${fmt(c.duotone)} Duotone variants in all, including ${fmt(meta.duotone.tintOnly)} tint and ${fmt(meta.duotone.singleColourAlternative)} single-colour)</span></div>
<div class="stat"><b>${fmt(c.filled)}</b><span>filled icons</span></div>
<div class="stat"><b>${fmt(c.dxbmarkCore)}</b><span>DXBMARK Core service icons</span></div>
<div class="stat"><b>${fmt(c.lucideNames)}</b><span>Lucide names mapped for migration</span></div>
</div></div></section>
<section class="alt"><div class="wrap">
<h2>DXBMARK Core</h2><p class="lead">Service icons for technology and managed services, drawn on the 24 pixel grid and reviewed at every size from 16 to 192 pixels.</p>
<div class="grid">${coreGrid}</div></div></section>
<section><div class="wrap">
<h2>Outline and Duotone</h2><p class="lead">The same geometry in both styles. Duotone adds a navy primary, an orange accent and a light fill, and every colour can be changed with props or CSS variables.</p>
<div class="pairs">${compare}</div></div></section>
<section class="alt"><div class="wrap cols">
<div><h2>React</h2><pre tabindex="0"><code>import { IconCloudUpload, IconDxManagedHosting } from "${esc(pkg.name)}";

&lt;IconCloudUpload size={24} /&gt;
&lt;IconDxManagedHosting variant="duotone" title="Managed hosting" /&gt;</code></pre></div>
<div><h2>Without a framework</h2><pre tabindex="0"><code>import { toSvg } from "${esc(pkg.name)}/svg-string";
import { iconHome } from "${esc(pkg.name)}/data";

const html = toSvg(iconHome, { size: 32, variant: "duotone" });</code></pre></div>
</div></section>
<section><div class="wrap">
<h2>Questions developers ask</h2>
<div class="faq">${faqHtml}</div>
</div></section>
<section><div class="wrap">
<h2>Links</h2>
<div class="links">
<a href="explorer/"><b>Icon Explorer</b><span>Search, preview and download every icon.</span></a>
<a href="storybook/"><b>Storybook</b><span>Components, props and framework examples.</span></a>
<a href="https://github.com/DXBMARK/icons/tree/main/docs"><b>Documentation</b><span>Guidelines, architecture and migration guides.</span></a>
<a href="https://github.com/DXBMARK/icons"><b>GitHub</b><span>Source code, issues and contributions.</span></a>
<a href="https://www.npmjs.com/package/${esc(pkg.name)}"><b>npm</b><span>${esc(pkg.name)}</span></a>
<a href="https://www.dxbmark.com"><b>DXBMARK</b><span>dxbmark.com</span></a>
<a href="mailto:support@dxbmark.com"><b>Support</b><span>support@dxbmark.com</span></a>
</div></div></section>
</main>
<footer><div class="wrap">Code and generated assets under the MIT licence. Icon geometry from Tabler Icons, MIT, Copyright (c) 2020-2026 Paweł Kuna. The DXBMARK name and company logo are not covered by the licence. Version ${esc(pkg.version)}. Support: support@dxbmark.com. General enquiries: info@dxbmark.com. Report security issues privately through GitHub, never in public issues.</div></footer>
<script>document.querySelectorAll('[data-copy]').forEach((b)=>b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(document.getElementById(b.dataset.copy).textContent);b.textContent='Copied'}catch{b.textContent='Select and copy'}setTimeout(()=>{b.textContent='Copy'},1600)}))</script>
</body>
</html>
`;
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'index.html'), html);
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
fs.copyFileSync(path.join(ROOT, '.github/assets/social-preview.png'), path.join(OUT, 'social-preview.png'));
fs.mkdirSync(path.join(OUT, 'fonts'), { recursive: true });
fs.copyFileSync(
  path.join(ROOT, 'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2'),
  path.join(OUT, 'fonts/inter-latin-wght-normal.woff2'),
);
fs.copyFileSync(path.join(ROOT, 'node_modules/@fontsource-variable/inter/LICENSE'), path.join(OUT, 'fonts/OFL.txt')); // SIL OFL 1.1 travels with the font file
// robots.txt is only read at a host root, so it takes effect on the custom domain, not under /icons/ on github.io.
if (canonical) {
  const today = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(
    path.join(OUT, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', 'explorer/'].map((p) => `  <url><loc>${esc(canonical + p)}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`,
  );
  fs.writeFileSync(
    path.join(OUT, 'robots.txt'),
    `User-agent: *\nAllow: /\nDisallow: /storybook/iframe.html\nSitemap: ${canonical}sitemap.xml\n`,
  );
}
console.log(
  'landing page ->',
  path.join(OUT, 'index.html'),
  (html.length / 1024).toFixed(1) + ' KB,',
  coreIcons.length,
  'core tiles,',
  pairIcons.length,
  'pairs',
  canonical ? 'canonical ' + canonical : 'no canonical',
);
