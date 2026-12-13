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
const pascal = (n) =>
  n
    .split('-')
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join('');
// Loads icon data by Tabler name. Missing names are skipped, so a later catalogue change never breaks the build.
async function byName(names, suffix = '') {
  const out = [];
  for (const n of names) {
    const f = `icon${pascal(n)}${suffix}.js`;
    if (fs.existsSync(path.join(DIST, 'esm/data', f))) out.push([n, await load(f)]);
  }
  return out;
}
const one = async (n, suffix = '') => (await byName([n], suffix))[0]?.[1];

const facts = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/readme-assets/release-facts.json'), 'utf8'));
const status = (name) => facts.frameworks.find((f) => f.name.startsWith(name))?.status || '';
const c = meta.counts;
const du = meta.duotone;
const core = [];
for (const d of meta.dxbmark) core.push({ ...d, icon: await load(`${d.data}.js`) });
const coreCats = [...new Set(core.map((d) => d.category))];
const lucide = meta.lucide || [];
const lucideBy = (m) => lucide.filter((l) => l.match === m).length;
const lucideIcons = lucide.length;

const svg = (icon, o = {}) => toSvg(icon, { quiet: true, ...o });
// Duotone colours follow the page theme through CSS variables, so one build serves light and dark.
const duo = (icon, size, extra = {}) =>
  svg(icon, { size, variant: 'duotone', primaryColor: 'var(--dx-p)', secondaryColor: 'var(--dx-a)', ...extra });
const ui = async (n, size = 20, o = {}) => {
  const ic = await one(n);
  return ic ? svg(ic, { size, ...o }) : '';
};

const outlineSet = await byName([
  'server',
  'cloud',
  'database',
  'shield-check',
  'code',
  'chart-line',
  'users',
  'settings',
]);
const filledSet = await byName(['home', 'heart', 'star', 'bell', 'user', 'folder', 'message', 'calendar'], 'Filled');
const duoSet = await byName(['cloud-upload', 'server-2', 'lock', 'world', 'robot', 'rocket', 'mail', 'chart-bar']);
const pairSet = await byName([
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
]);
const heroIds = [
  'dx-managed-hosting',
  'dx-ai-agents',
  'dx-cloud-infrastructure',
  'dx-cybersecurity',
  'dx-dashboards',
  'dx-api-development',
  'dx-containers',
  'dx-databases',
  'dx-dev-ops',
  'dx-networking',
  'dx-monitoring',
  'dx-mcp-integrations',
];
const heroIcons = heroIds.map((id) => core.find((d) => d.id === id)).filter(Boolean);
const pgIds = [
  'dx-cloud-infrastructure',
  'dx-cybersecurity',
  'dx-ai-agents',
  'dx-databases',
  'dx-business-analytics',
  'dx-technical-support',
  'dx-ecommerce',
  'dx-system-architecture',
];
const pgIcons = pgIds.map((id) => core.find((d) => d.id === id)).filter(Boolean);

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
    'Does importing one icon load the whole catalogue?',
    'No. Every icon is its own ES module, so bundlers include only the icons you import. Each icon can also be imported by path, for example <code>@dxbmark/icons/icons/IconHome</code>.',
  ],
  [
    'Are the icons accessible?',
    'Icons are hidden from assistive technology by default. Pass a <code>title</code> or <code>aria-label</code> to give an icon an accessible name and <code>role="img"</code>.',
  ],
  [
    'Can I use my own colours?',
    'Yes. Outline icons follow <code>currentColor</code>. Duotone icons take <code>primaryColor</code> and <code>secondaryColor</code> props, or the <code>--dx-primary</code> and <code>--dx-secondary</code> CSS variables.',
  ],
  [
    'What licence does it use?',
    'MIT, for the code, the generated icons, the DXBMARK Core artwork and the Duotone colour roles. The original Tabler geometry is MIT, Copyright (c) 2020-2026 Paweł Kuna. The DXBMARK name and company logo are not covered.',
  ],
];

// ---- framework documentation tabs ------------------------------------------
const P = esc(pkg.name);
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
const fwTabs = [];
const fwPanels = [];
for (const [id, label, icon, note, code] of fw) {
  const first = fwTabs.length === 0;
  fwTabs.push(
    `<button type="button" role="tab" id="tab-${id}" aria-controls="panel-${id}" aria-selected="${first}" tabindex="${first ? 0 : -1}">${await ui(icon, 18)}<span>${esc(label)}</span></button>`,
  );
  fwPanels.push(
    `<div role="tabpanel" id="panel-${id}" aria-labelledby="tab-${id}"${first ? '' : ' hidden'}><pre tabindex="0"><code>${esc(code)}</code></pre><p class="note">${await ui('circle-check', 16)}<span>${esc(note)}</span></p></div>`,
  );
}

// ---- reusable pieces ---------------------------------------------------------
const tileRow = (items, render) =>
  items.map(([n, ic]) => `<span class="ic" title="${esc(n)}">${render(ic)}</span>`).join('');
const collections = [
  [
    'Technology Outline',
    `${fmt(c.outline)} icons`,
    'Clean 2 px line icons for applications, dashboards and admin interfaces. They follow your text colour.',
    tileRow(outlineSet, (ic) => svg(ic, { size: 28 })),
    'outline',
  ],
  [
    'Premium Duotone',
    `${fmt(du.twoColour)} two-colour icons`,
    `A navy structure with an orange accent for websites and marketing. ${fmt(c.duotone)} Duotone variants in all, including ${fmt(du.tintOnly)} tint and ${fmt(du.singleColourAlternative)} single-colour.`,
    tileRow(duoSet, (ic) => duo(ic, 28)),
    'duotone',
  ],
  [
    'Tabler Filled',
    `${fmt(c.filled)} icons`,
    'Solid shapes for selected states, badges and compact controls, from Tabler Icons.',
    tileRow(filledSet, (ic) => svg(ic, { size: 28 })),
    'filled',
  ],
  [
    'DXBMARK Core',
    `${fmt(c.dxbmarkCore)} service icons`,
    'Technology and managed-service icons in six categories, reviewed at every size from 16 to 192 pixels.',
    core
      .slice(0, 8)
      .map((d) => `<span class="ic" title="${esc(d.label)}">${duo(d.icon, 28)}</span>`)
      .join(''),
    'core',
  ],
]
  .map(
    ([t, n, d, icons]) =>
      `<article class="card coll"><div class="coll-icons">${icons}</div><h3>${esc(t)}</h3><p class="count">${esc(n)}</p><p>${esc(d)}</p></article>`,
  )
  .join('');
const pairs = pairSet
  .map(([n, ic]) => `<div class="pair" title="${esc(n)}">${svg(ic, { size: 28 })}${duo(ic, 28)}</div>`)
  .join('');
const coreHtml = coreCats
  .map(
    (cat) =>
      `<div class="cat"><h3>${esc(cat)}</h3><div class="core-grid">${core
        .filter((d) => d.category === cat)
        .map(
          (d) =>
            `<figure class="tile">${duo(d.icon, 36)}<figcaption>${esc(d.label)}<code>${esc(d.component)}</code></figcaption></figure>`,
        )
        .join('')}</div></div>`,
  )
  .join('');
const heroGrid = heroIcons
  .map((d, i) => `<span class="h-tile${i === 5 ? ' on' : ''}" title="${esc(d.label)}">${duo(d.icon, 30)}</span>`)
  .join('');
const pgHtml = pgIcons
  .map(
    (d) =>
      `<span class="pg-ic" title="${esc(d.label)}">${svg(d.icon, { size: 40, variant: 'duotone', primaryColor: 'var(--pg-p)', secondaryColor: 'var(--pg-a)' })}</span>`,
  )
  .join('');
const faqHtml = faq.map(([q, a]) => `<details class="qa"><summary>${esc(q)}</summary><p>${a}</p></details>`).join('');

const LIGHT = `--bg:#ffffff;--surface:#f4f6fa;--card:#ffffff;--line:#e3e8f0;--ink:${DXBMARK_NAVY};--text:#1e2b45;--muted:#4b5b76;--accent-text:#a64b06;--dx-p:${DXBMARK_NAVY};--dx-a:${DXBMARK_ORANGE};--code:#0a1f46;--code-ink:#e8eefa;--hero:${DXBMARK_NAVY};--hero-2:#123067;--tile:#0d2756;--tile-line:#233f74;color-scheme:light`;
const DARK = `--bg:#071630;--surface:#0a1f46;--card:#0d2552;--line:#1c3768;--ink:#ffffff;--text:#e3e9f4;--muted:#a9b6cc;--accent-text:${DXBMARK_ORANGE};--dx-p:#ffffff;--dx-a:${DXBMARK_ORANGE};--code:#05112a;--code-ink:#e8eefa;--hero:#05112a;--hero-2:#0a1f46;--tile:#0d2552;--tile-line:#1c3768;color-scheme:dark`;

const html = `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>DXBMARK Icons: open-source icon library for React, Vue, Svelte and HTML</title>
<meta name="description" content="${fmt(c.outline)} outline and ${fmt(c.filled)} filled icons from Tabler, ${fmt(du.twoColour)} two-colour Premium Duotone icons and ${fmt(c.dxbmarkCore)} DXBMARK Core service icons, in one MIT package for React, Vue, Svelte, Angular and HTML.">
<meta name="theme-color" content="${DXBMARK_NAVY}">
${canonical ? `<link rel="canonical" href="${esc(canonical)}">\n<meta property="og:url" content="${esc(canonical)}">` : ''}
<meta property="og:title" content="DXBMARK Icons">
<meta property="og:type" content="website">
<meta property="og:site_name" content="DXBMARK Icons">
<meta property="og:image" content="${esc((canonical || '') + 'social-preview.png')}">
<meta property="og:image:width" content="1280"><meta property="og:image:height" content="640">
<meta property="og:image:alt" content="DXBMARK Icons: Technology Outline and Premium Duotone icons in one package">
<meta name="twitter:card" content="summary_large_image">
<meta property="og:description" content="Technology Outline and Premium Duotone icons for React, Vue, Svelte, Solid, Preact, Astro, Web Components and plain HTML.">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
<script>try{var t=localStorage.getItem('dx-theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}</script>
<style>@font-face{font-family:"Inter";font-style:normal;font-weight:100 900;font-display:swap;src:url("fonts/inter-latin-wght-normal.woff2") format("woff2")}</style>
<style>
:root{${LIGHT};--navy:${DXBMARK_NAVY};--orange:${DXBMARK_ORANGE}}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]){${DARK}}}
:root[data-theme=dark]{${DARK}}
*{box-sizing:border-box}html{scroll-behavior:smooth}@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
body{margin:0;font-family:Inter,system-ui,sans-serif;color:var(--text);background:var(--bg);line-height:1.6;-webkit-font-smoothing:antialiased}
a{color:var(--ink)}a:focus-visible,button:focus-visible,summary:focus-visible,input:focus-visible,pre:focus-visible{outline:3px solid var(--orange);outline-offset:2px}
svg{flex:none}
.skip{position:absolute;left:-999px;top:8px;background:var(--orange);color:var(--navy);padding:8px 14px;border-radius:8px;font-weight:700;z-index:9}.skip:focus{left:8px}
.wrap{max-width:1160px;margin:0 auto;padding:0 24px}
header.top{position:sticky;top:0;z-index:5;background:var(--hero);border-bottom:1px solid var(--tile-line)}
header.top .wrap{display:flex;align-items:center;gap:20px;height:64px}
.brand{font-weight:800;letter-spacing:.02em;color:#fff;text-decoration:none;font-size:18px;margin-right:auto}.brand span{color:var(--orange)}
nav.main{display:flex;gap:18px;align-items:center}nav.main a{color:#c7d2e6;text-decoration:none;font-weight:500;font-size:15px}nav.main a:hover{color:#fff}
@media (max-width:900px){nav.main .opt{display:none}}@media (max-width:560px){nav.main{gap:12px}nav.main a{font-size:14px}header.top .wrap{gap:12px}}@media (max-width:380px){nav.main .narrow-hide{display:none}.brand{font-size:16px}}
.theme{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:10px;border:1px solid var(--tile-line);background:transparent;color:#fff;cursor:pointer}
.theme .sun{display:none}:root[data-theme=dark] .theme .sun{display:block}:root[data-theme=dark] .theme .moon{display:none}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]) .theme .sun{display:block}:root:not([data-theme=light]) .theme .moon{display:none}}
.hero{background:linear-gradient(160deg,var(--hero) 0%,var(--hero-2) 100%);color:#fff;padding:72px 0 88px}
.hero .wrap{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:48px;align-items:center}@media (max-width:900px){.hero .wrap{grid-template-columns:minmax(0,1fr)}.h-grid{max-width:420px}}
.eyebrow{display:inline-flex;align-items:center;gap:8px;font-size:13px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--orange);margin:0 0 16px}
.hero h1{font-size:clamp(36px,5.4vw,60px);line-height:1.05;letter-spacing:-.02em;margin:0 0 20px;font-weight:800}
.hero p.sub{color:#c7d2e6;font-size:19px;max-width:620px;margin:0 0 28px}
.cta{display:flex;flex-wrap:wrap;gap:12px}.btn{display:inline-flex;align-items:center;gap:8px;padding:12px 20px;border-radius:10px;font-weight:600;text-decoration:none;font-size:16px}
.btn.primary{background:var(--orange);color:var(--navy)}.btn.ghost{border:1px solid #3b4f78;color:#fff}.btn.ghost:hover{border-color:#c7d2e6}
.install{margin-top:28px;display:inline-flex;flex-wrap:wrap;align-items:center;gap:12px;background:var(--tile);border:1px solid var(--tile-line);border-radius:12px;padding:10px 12px 10px 16px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:#fff;max-width:100%}
.install .p{color:var(--orange)}.install code{min-width:0;overflow-x:auto;white-space:nowrap}
.copy{display:inline-flex;align-items:center;gap:6px;background:transparent;border:1px solid #3b4f78;color:#e3e9f4;border-radius:8px;padding:6px 10px;font:inherit;font-family:Inter,system-ui,sans-serif;font-size:13px;cursor:pointer}
.meta-row{display:flex;flex-wrap:wrap;gap:8px 20px;margin-top:22px;color:#c7d2e6;font-size:14px}.meta-row span{display:inline-flex;align-items:center;gap:6px}
.h-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
.h-tile{aspect-ratio:1;display:flex;align-items:center;justify-content:center;border-radius:18px;background:var(--tile);border:1px solid var(--tile-line);--dx-p:#ffffff;--dx-a:${DXBMARK_ORANGE}}
.h-tile.on{background:var(--orange);border-color:var(--orange);--dx-p:${DXBMARK_NAVY};--dx-a:#ffffff}
section{padding:80px 0;scroll-margin-top:64px}section.alt{background:var(--surface)}
h2{font-size:clamp(28px,3.4vw,38px);line-height:1.15;letter-spacing:-.01em;margin:0 0 10px;color:var(--ink)}
.kicker{font-size:13px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--accent-text);margin:0 0 10px}
.lead{color:var(--muted);margin:0 0 36px;max-width:740px;font-size:18px}
h3{color:var(--ink);margin:0 0 6px;font-size:19px}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:16px}
.stat{border:1px solid var(--line);border-radius:14px;padding:20px;background:var(--card)}.stat b{display:block;font-size:30px;color:var(--ink);letter-spacing:-.01em}.stat span{color:var(--muted);font-size:14px}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(250px,100%),1fr));gap:18px}
.card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:24px}
.coll .coll-icons{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:20px;color:var(--ink)}
.coll .ic{display:flex;align-items:center;justify-content:center;aspect-ratio:1;border-radius:12px;background:var(--surface)}
.coll .count{color:var(--accent-text);font-weight:700;margin:0 0 8px}.coll p{margin:0;color:var(--muted);font-size:15px}
.pairs{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:12px;color:var(--ink)}
.pair{display:flex;justify-content:center;gap:14px;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px}
.legend{display:flex;flex-wrap:wrap;gap:8px 24px;margin:20px 0 0;color:var(--muted);font-size:14px}
.cat{margin-bottom:32px}.cat h3{font-size:16px;margin-bottom:12px}
.core-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:12px}
.tile{margin:0;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:18px 12px;text-align:center}
.tile figcaption{font-size:14px;color:var(--text);margin-top:10px;line-height:1.35}.tile code{display:block;font-size:11px;color:var(--muted);margin-top:4px;word-break:break-all}
.pg{display:grid;grid-template-columns:320px minmax(0,1fr);gap:24px}@media (max-width:860px){.pg{grid-template-columns:minmax(0,1fr)}}
.controls{display:grid;gap:18px;align-content:start}
.field label{display:block;font-weight:600;color:var(--ink);font-size:14px;margin-bottom:6px}
.field .row{display:flex;align-items:center;gap:10px}.field output{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13px;color:var(--muted);min-width:64px}
input[type=color]{width:48px;height:40px;border:1px solid var(--line);border-radius:10px;background:var(--card);padding:3px;cursor:pointer}
input[type=range]{width:100%;accent-color:var(--orange)}
.seg{display:inline-flex;border:1px solid var(--line);border-radius:10px;overflow:hidden}
.seg button{border:0;background:var(--card);color:var(--text);padding:8px 14px;font:inherit;font-size:14px;cursor:pointer}.seg button[aria-pressed=true]{background:var(--navy);color:#fff}
.reset{justify-self:start;background:transparent;border:1px solid var(--line);color:var(--text);border-radius:10px;padding:8px 14px;font:inherit;font-size:14px;cursor:pointer}
.canvas{border:1px solid var(--line);border-radius:16px;padding:28px;background:#ffffff;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;--pg-p:${DXBMARK_NAVY};--pg-a:${DXBMARK_ORANGE};--pg-s:40px;--pg-w:2}
.canvas.dark{background:${DXBMARK_NAVY}}
.pg-ic{display:flex;align-items:center;justify-content:center;min-height:88px}.pg-ic svg{width:var(--pg-s);height:var(--pg-s);max-width:100%;stroke-width:var(--pg-w)}
pre{background:var(--code);color:var(--code-ink);border-radius:14px;padding:18px 20px;overflow:auto;font-size:14px;line-height:1.55;margin:0}code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace}
p code,li code,.qa code{background:var(--surface);border:1px solid var(--line);border-radius:6px;padding:1px 6px;font-size:.9em;color:var(--ink)}
.snippet{margin-top:16px}
.tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}
.tabs [role=tab]{display:inline-flex;align-items:center;gap:8px;border:1px solid var(--line);background:var(--card);color:var(--text);border-radius:999px;padding:8px 14px;font:inherit;font-size:14px;font-weight:500;cursor:pointer}
.tabs [role=tab][aria-selected=true]{background:var(--navy);border-color:var(--navy);color:#fff}
.note{display:flex;gap:8px;align-items:flex-start;color:var(--muted);font-size:14px;margin:12px 0 0}.note svg{color:var(--accent-text);margin-top:3px}
.two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:28px}@media (max-width:860px){.two{grid-template-columns:minmax(0,1fr)}}
.pm{display:grid;gap:10px}
ul.ticks{list-style:none;padding:0;margin:0;display:grid;gap:10px}ul.ticks li{display:flex;gap:10px;align-items:flex-start;color:var(--text)}ul.ticks svg{color:var(--accent-text);margin-top:3px}
.mini{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin:24px 0}
.mini div{border:1px solid var(--line);border-radius:12px;padding:14px;background:var(--card)}.mini b{display:block;font-size:24px;color:var(--ink)}.mini span{font-size:13px;color:var(--muted)}
.faq{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr));gap:12px}
.qa{border:1px solid var(--line);border-radius:12px;background:var(--card);padding:4px 18px}
.qa summary{cursor:pointer;font-weight:600;color:var(--ink);padding:14px 0;list-style:none}.qa summary::-webkit-details-marker{display:none}
.qa summary::after{content:"+";float:right;color:var(--accent-text);font-weight:700}.qa[open] summary::after{content:"\\2212"}
.qa p{margin:0 0 16px;color:var(--muted)}
.links{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr));gap:14px}
.links a{display:flex;gap:14px;align-items:flex-start;border:1px solid var(--line);border-radius:14px;padding:18px;text-decoration:none;background:var(--card);color:var(--ink)}
.links a:hover{border-color:var(--accent-text)}.links b{display:block}.links span{color:var(--muted);font-size:14px}
footer{background:var(--hero);color:#c7d2e6;padding:40px 0;font-size:14px}footer a{color:#fff}footer p{margin:0 0 10px;max-width:900px}
</style>
</head>
<body>
<a class="skip" href="#content">Skip to content</a>
<header class="top"><div class="wrap"><a class="brand" href="./">DXBMARK <span>Icons</span></a>
<nav class="main" aria-label="Main"><a class="opt" href="#collections">Collections</a><a class="opt" href="#customise">Customise</a><a class="narrow-hide" href="#docs">Docs</a><a href="explorer/">Explorer</a><a class="opt" href="https://github.com/DXBMARK/icons">GitHub</a></nav>
<button type="button" class="theme" id="theme" aria-label="Switch colour theme"><span class="moon">${await ui('moon', 20)}</span><span class="sun">${await ui('sun', 20)}</span></button>
</div></header>
<main id="content">
<div class="hero"><div class="wrap">
<div>
<p class="eyebrow">Open-source icon system · v${esc(pkg.version)}</p>
<h1>Icons for products that build, scale and run.</h1>
<p class="sub">${fmt(c.reactComponents)} icon components in two directions: Technology Outline for application interfaces and Premium Duotone for websites and marketing. One package, no runtime dependencies, adapters for the frameworks you use.</p>
<div class="cta"><a class="btn primary" href="explorer/">${await ui('layout-grid', 18)}Browse all icons</a><a class="btn ghost" href="#docs">${await ui('book', 18)}Get started</a><a class="btn ghost" href="https://github.com/DXBMARK/icons">${await ui('brand-github', 18)}GitHub</a></div>
<div class="install"><code id="cmd"><span class="p">$</span> npm install ${P}</code><button type="button" class="copy" data-copy="cmd" data-text="npm install ${P}">Copy</button></div>
<div class="meta-row"><span>${await ui('license', 16)}MIT licence</span><span>${await ui('package', 16)}Zero runtime dependencies</span><span>${await ui('brand-typescript', 16)}TypeScript included</span><span>${await ui('accessible', 16)}Accessible by default</span></div>
</div>
<div class="h-grid" aria-hidden="true">${heroGrid}</div>
</div></div>

<section aria-labelledby="inside"><div class="wrap">
<p class="kicker">What is inside</p><h2 id="inside">The complete Tabler catalogue, extended</h2>
<p class="lead">Built from Tabler Icons ${esc(meta.upstream.version)}, with DXBMARK Premium Duotone colour roles applied by a reviewed rule engine and manual overrides, plus the DXBMARK Core service collection.</p>
<div class="stats">
<div class="stat"><b>${fmt(c.outline)}</b><span>Technology Outline icons</span></div>
<div class="stat"><b>${fmt(du.twoColour)}</b><span>two-colour Premium Duotone icons</span></div>
<div class="stat"><b>${fmt(c.filled)}</b><span>Tabler Filled icons</span></div>
<div class="stat"><b>${fmt(c.dxbmarkCore)}</b><span>DXBMARK Core service icons</span></div>
<div class="stat"><b>${fmt(c.lucideNames)}</b><span>Lucide names mapped for migration</span></div>
</div></div></section>

<section class="alt" id="collections" aria-labelledby="coll-h"><div class="wrap">
<p class="kicker">Collections</p><h2 id="coll-h">Four collections, one install</h2>
<p class="lead">Every collection ships as React components, framework adapters, SVG files, sprites and Iconify sets from the same package.</p>
<div class="cards">${collections}</div>
</div></section>

<section id="styles" aria-labelledby="styles-h"><div class="wrap">
<p class="kicker">Styles</p><h2 id="styles-h">Two directions, one geometry</h2>
<p class="lead">The same 24 pixel drawing in both directions, so outline and duotone icons sit together without clashing. Colour roles follow what each part of the drawing means, never path order.</p>
<div class="pairs">${pairs}</div>
<p class="legend"><span>Left: Technology Outline</span><span>Right: Premium Duotone</span></p>
</div></section>

<section class="alt" id="core" aria-labelledby="core-h"><div class="wrap">
<p class="kicker">DXBMARK Core</p><h2 id="core-h">Service icons for technology companies</h2>
<p class="lead">${fmt(c.dxbmarkCore)} icons for software, AI, cloud, business systems, security and professional services. Each one is available as an <code>IconDx</code> component.</p>
${coreHtml}
</div></section>

<section id="customise" aria-labelledby="pg-h"><div class="wrap">
<p class="kicker">Colour customisation</p><h2 id="pg-h">Make it yours</h2>
<p class="lead">Duotone icons take a primary structure colour and a secondary accent. Change them with props, or once for a whole page with the <code>--dx-primary</code> and <code>--dx-secondary</code> CSS variables.</p>
<div class="pg">
<form class="controls" id="pg-form" onsubmit="return false">
<div class="field"><label for="pg-p">Primary colour</label><div class="row"><input type="color" id="pg-p" value="${DXBMARK_NAVY.toLowerCase()}"><output for="pg-p" id="pg-p-out">${DXBMARK_NAVY}</output></div></div>
<div class="field"><label for="pg-a">Secondary colour</label><div class="row"><input type="color" id="pg-a" value="${DXBMARK_ORANGE.toLowerCase()}"><output for="pg-a" id="pg-a-out">${DXBMARK_ORANGE}</output></div></div>
<div class="field"><label for="pg-s">Size</label><div class="row"><input type="range" id="pg-s" min="16" max="64" step="4" value="40"><output for="pg-s" id="pg-s-out">40 px</output></div></div>
<div class="field"><label for="pg-w">Stroke width</label><div class="row"><input type="range" id="pg-w" min="1" max="3" step="0.25" value="2"><output for="pg-w" id="pg-w-out">2</output></div></div>
<div class="field"><span id="canvas-l" class="lbl"><b>Preview on</b></span><div class="seg" role="group" aria-labelledby="canvas-l"><button type="button" data-canvas="light" aria-pressed="true">Light</button><button type="button" data-canvas="dark" aria-pressed="false">Dark</button></div></div>
<button type="button" class="reset" id="pg-reset">Reset to DXBMARK colours</button>
</form>
<div>
<div class="canvas" id="canvas">${pgHtml}</div>
<div class="snippet"><pre tabindex="0"><code id="pg-code">&lt;IconDxCloudInfrastructure variant="duotone" size={40} primaryColor="${DXBMARK_NAVY}" secondaryColor="${DXBMARK_ORANGE}" /&gt;</code></pre></div>
</div>
</div>
</div></section>

<section class="alt" id="docs" aria-labelledby="docs-h"><div class="wrap">
<p class="kicker">Documentation</p><h2 id="docs-h">Install once, use everywhere</h2>
<div class="two">
<div><h3>Install</h3><div class="pm"><pre tabindex="0"><code>npm install ${P}
pnpm add ${P}
yarn add ${P}</code></pre></div>
<p class="note">${await ui('circle-check', 16)}<span>React, Vue, Svelte, SolidJS, Preact and react-native-svg are optional peer dependencies. Install only the one your project already uses.</span></p></div>
<div><h3>What you get</h3><ul class="ticks">
<li>${await ui('check', 18)}<span>Every icon is its own ES module, so only the icons you import ship.</span></li>
<li>${await ui('check', 18)}<span>TypeScript declarations for every export. An unsupported variant is a compile-time error.</span></li>
<li>${await ui('check', 18)}<span>Icons are hidden from screen readers unless you give them a <code>title</code>.</span></li>
<li>${await ui('check', 18)}<span>SVG files, sprites, Iconify JSON, metadata and brand tokens in the same install.</span></li>
</ul></div>
</div>
<h3 style="margin-top:40px">Frameworks</h3>
<div class="tabs" role="tablist" aria-label="Framework examples">${fwTabs.join('')}</div>
${fwPanels.join('')}
</div></section>

<section id="lucide" aria-labelledby="lucide-h"><div class="wrap two">
<div><p class="kicker">Migration</p><h2 id="lucide-h">Coming from Lucide</h2>
<p class="lead">Change the import path first, then move to native names at your own pace.</p>
<pre tabindex="0"><code>- import { Server, Cloud } from 'lucide-react';
+ import { Server, Cloud } from '${P}/lucide-compat';</code></pre></div>
<div><div class="mini">
<div><b>${fmt(lucideIcons)}</b><span>Lucide icons mapped</span></div>
<div><b>${fmt(c.lucideNames)}</b><span>names, as Name and NameIcon</span></div>
<div><b>${fmt(lucideBy('exact'))}</b><span>exact matches</span></div>
<div><b>${fmt(lucideBy('semantic'))}</b><span>same meaning</span></div>
</div>
<p class="note">${await ui('info-circle', 16)}<span>Limitations: the mapping covers the ${fmt(lucideIcons)} most used Lucide icons, not the whole Lucide set. ${fmt(lucideBy('approximate'))} are close approximations and ${fmt(lucideBy('custom'))} uses a DXBMARK replacement. Names outside the mapping need a native icon name. The <a href="https://github.com/DXBMARK/icons/blob/main/docs/lucide-migration-guide.md">migration guide</a> lists every mapping.</span></p></div>
</div></section>

<section class="alt" id="faq" aria-labelledby="faq-h"><div class="wrap">
<p class="kicker">FAQ</p><h2 id="faq-h">Questions developers ask</h2>
<div class="faq">${faqHtml}</div>
</div></section>

<section id="licence" aria-labelledby="lic-h"><div class="wrap two">
<div><p class="kicker">Licence and attribution</p><h2 id="lic-h">Open source, clearly credited</h2>
<ul class="ticks">
<li>${await ui('license', 18)}<span><b>This package:</b> MIT, Copyright (c) 2026 DXBMARK LLC. Covers the code, the generated components and assets, the DXBMARK Core artwork and the Premium Duotone colour roles.</span></li>
<li>${await ui('heart', 18)}<span><b>Tabler Icons:</b> MIT, Copyright (c) 2020-2026 Paweł Kuna. Every outline and filled drawing comes from <a href="https://tabler.io/icons">Tabler Icons</a> ${esc(meta.upstream.version)}.</span></li>
<li>${await ui('alert-triangle', 18)}<span><b>Brand icons:</b> the ${fmt(c.trademarkIcons)} third-party brand icons are drawings, not a trademark licence. Use them only to refer to the product they depict.</span></li>
<li>${await ui('lock', 18)}<span><b>Not covered:</b> the DXBMARK name, company logo and corporate brand materials.</span></li>
</ul></div>
<div><h3 style="margin-top:46px">Resources</h3><div class="links">
<a href="explorer/">${await ui('layout-grid', 22)}<div><b>Icon Explorer</b><span>Search, preview and download every icon.</span></div></a>
<a href="storybook/">${await ui('components', 22)}<div><b>Storybook</b><span>Components, props and framework examples.</span></div></a>
<a href="https://github.com/DXBMARK/icons/tree/main/docs">${await ui('book', 22)}<div><b>Guides</b><span>Design guidelines, architecture and migration.</span></div></a>
<a href="https://www.npmjs.com/package/${P}">${await ui('brand-npm', 22)}<div><b>npm</b><span>${P}</span></div></a>
<a href="https://github.com/DXBMARK/icons">${await ui('brand-github', 22)}<div><b>GitHub</b><span>Source, issues and contributions.</span></div></a>
<a href="https://github.com/DXBMARK/icons/blob/main/THIRD_PARTY_NOTICES.md">${await ui('file-certificate', 22)}<div><b>Third-party notices</b><span>Full Tabler and font licence texts.</span></div></a>
</div></div>
</div></section>
</main>
<footer><div class="wrap">
<p><b style="color:#fff">DXBMARK Icons</b> ${esc(pkg.version)}. Code and generated assets under the MIT licence. Icon geometry from Tabler Icons, MIT, Copyright (c) 2020-2026 Paweł Kuna. Inter typeface, SIL Open Font Licence 1.1.</p>
<p>Technical support: <a href="mailto:support@dxbmark.com">support@dxbmark.com</a>. General enquiries: <a href="mailto:info@dxbmark.com">info@dxbmark.com</a>. Report security issues privately through the repository's Security tab, never in public issues.</p>
<p><a href="https://www.dxbmark.com">dxbmark.com</a> · <a href="https://github.com/DXBMARK/icons">GitHub</a> · <a href="https://www.npmjs.com/package/${P}">npm</a></p>
</div></footer>
<script>
(function(){
var d=document,root=d.documentElement,tb=d.getElementById('theme');
function cur(){return root.dataset.theme||(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}
function label(){tb.setAttribute('aria-label',cur()==='dark'?'Switch to light theme':'Switch to dark theme')}
label();tb.addEventListener('click',function(){var n=cur()==='dark'?'light':'dark';root.dataset.theme=n;try{localStorage.setItem('dx-theme',n)}catch(e){}label()});
d.querySelectorAll('[data-copy]').forEach(function(b){b.addEventListener('click',function(){var t=b.dataset.text;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){b.textContent='Copied'},function(){b.textContent='Select and copy'});setTimeout(function(){b.textContent='Copy'},1600)})});
var tabs=[].slice.call(d.querySelectorAll('[role=tab]'));
function sel(t,focus){tabs.forEach(function(x){var on=x===t;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;d.getElementById(x.getAttribute('aria-controls')).hidden=!on});if(focus)t.focus()}
tabs.forEach(function(t,i){t.addEventListener('click',function(){sel(t)});t.addEventListener('keydown',function(e){var j=e.key==='ArrowRight'?i+1:e.key==='ArrowLeft'?i-1:e.key==='Home'?0:e.key==='End'?tabs.length-1:-1;if(j<0&&e.key!=='ArrowLeft')return;e.preventDefault();sel(tabs[(j+tabs.length)%tabs.length],true)})});
var cv=d.getElementById('canvas'),P0='${DXBMARK_NAVY}',A0='${DXBMARK_ORANGE}',f={p:d.getElementById('pg-p'),a:d.getElementById('pg-a'),s:d.getElementById('pg-s'),w:d.getElementById('pg-w')};
function up(){var p=f.p.value.toUpperCase(),a=f.a.value.toUpperCase();cv.style.setProperty('--pg-p',p);cv.style.setProperty('--pg-a',a);cv.style.setProperty('--pg-s',f.s.value+'px');cv.style.setProperty('--pg-w',f.w.value);
d.getElementById('pg-p-out').textContent=p;d.getElementById('pg-a-out').textContent=a;d.getElementById('pg-s-out').textContent=f.s.value+' px';d.getElementById('pg-w-out').textContent=f.w.value;
d.getElementById('pg-code').textContent='<IconDxCloudInfrastructure variant="duotone" size={'+f.s.value+'}'+(f.w.value!=='2'?' stroke={'+f.w.value+'}':'')+' primaryColor="'+p+'" secondaryColor="'+a+'" />'}
['p','a','s','w'].forEach(function(k){f[k].addEventListener('input',up)});
d.getElementById('pg-reset').addEventListener('click',function(){f.p.value=P0.toLowerCase();f.a.value=A0.toLowerCase();f.s.value=40;f.w.value=2;up()});
d.querySelectorAll('[data-canvas]').forEach(function(b){b.addEventListener('click',function(){var dark=b.dataset.canvas==='dark';cv.classList.toggle('dark',dark);d.querySelectorAll('[data-canvas]').forEach(function(x){x.setAttribute('aria-pressed',x===b)});
if(dark&&f.p.value.toUpperCase()===P0){f.p.value='#ffffff'}else if(!dark&&f.p.value.toUpperCase()==='#FFFFFF'){f.p.value=P0.toLowerCase()}up()})});
})();
</script>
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
  core.length,
  'core tiles,',
  pairSet.length,
  'pairs,',
  fw.length,
  'framework examples',
  canonical ? 'canonical ' + canonical : 'no canonical',
);
