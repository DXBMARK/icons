// Build the self-contained @dxbmark/icons package: pinned Tabler release + DXBMARK sources -> data + adapters + assets.
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { transformSync } from '@babel/core';
import { CORE } from '../sources/dxbmark/core.mjs';
import { LUCIDE_MAP } from '../sources/compat/lucide-map.mjs';
import { toSvg } from '../src/core/render.js';
import { replaceOnce } from './lib/encoding.mjs';
const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const PKG = path.join(ROOT, 'package');
const DIST = path.join(PKG, 'dist');
const ESM = 'esm';
const UP = path.join(ROOT, 'node_modules/@tabler/icons');
const PINNED = '3.56.0';
const PKGJSON = JSON.parse(fs.readFileSync(path.join(PKG, 'package.json'), 'utf8'));
const VERSION = PKGJSON.version;
const log = (...a) => console.log('[build]', ...a);
// 1. Upstream: exact version, licence, integrity
const upPkg = JSON.parse(fs.readFileSync(path.join(UP, 'package.json'), 'utf8'));
if (upPkg.version !== PINNED) throw new Error(`Tabler ${upPkg.version} found, ${PINNED} pinned`);
const lock = JSON.parse(fs.readFileSync(path.join(ROOT, 'package-lock.json'), 'utf8')).packages[
  'node_modules/@tabler/icons'
];
const licence = fs.readFileSync(path.join(UP, 'LICENSE'), 'utf8');
if (!/MIT License/.test(licence)) throw new Error('Tabler licence changed');
const META = JSON.parse(fs.readFileSync(path.join(UP, 'icons.json'), 'utf8'));
const OUT = JSON.parse(fs.readFileSync(path.join(UP, 'tabler-nodes-outline.json'), 'utf8'));
const FIL = JSON.parse(fs.readFileSync(path.join(UP, 'tabler-nodes-filled.json'), 'utf8'));
const ROLES = JSON.parse(fs.readFileSync(path.join(ROOT, 'sources/duotone/roles.generated.json'), 'utf8'));
if (ROLES.tabler !== PINNED)
  throw new Error('roles.generated.json is for another Tabler release: run node scripts/roles.mjs');
const hash = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const aliasDir = path.join(ROOT, 'node_modules/@tabler/icons-react/dist/esm/icons');
const ALIASES = {};
for (const f of fs.readdirSync(aliasDir)) {
  const s = fs.readFileSync(path.join(aliasDir, f), 'utf8');
  const m = s.match(/^export \* from '\.\/(\w+)\.mjs';/);
  if (m) ALIASES[f.replace('.mjs', '')] = m[1];
}
// 2. Validate the catalogue: only <path d> nodes with safe values
const problems = [];
const clean = (name, nodes) =>
  nodes.map(([t, a]) => {
    if (t !== 'path') problems.push(`${name}: tag ${t}`);
    const o = {};
    for (const k in a) {
      if (k === 'key') continue;
      if (!['d', 'fill', 'opacity', 'stroke', 'fill-opacity'].includes(k)) problems.push(`${name}: attr ${k}`);
      if (/javascript:|url\(|<|>/i.test(a[k])) problems.push(`${name}: unsafe`);
      o[k] = a[k];
    }
    return [t, o];
  });
for (const n in OUT) OUT[n] = clean(n, OUT[n]);
for (const n in FIL) FIL[n] = clean(n + '-filled', FIL[n]);
if (problems.length) throw new Error('Catalogue problems: ' + problems.slice(0, 5).join('; '));
const outlineNames = Object.keys(OUT).sort();
const filledNames = Object.keys(FIL).sort();
if (outlineNames.length !== Object.keys(META).length) throw new Error('metadata count mismatch');
for (const n of outlineNames) if (!ROLES.roles[n]) throw new Error('no duotone roles for ' + n);
// 3. Names: every exported identifier is registered once per entry point; a collision fails the build
const pascal = (n) =>
  'Icon' +
  n
    .split('-')
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join('');
const dataName = (C) => 'icon' + C.slice(4);
const registry = new Map();
const claim = (n, src) => {
  if (registry.has(n)) throw new Error(`Name collision: ${n} (${registry.get(n)} vs ${src})`);
  registry.set(n, src);
};
['createIcon', 'DxIcon', 'IconProvider', 'IconContext', 'DXBMARK_NAVY', 'DXBMARK_ORANGE'].forEach((n) =>
  claim(n, 'runtime'),
);
outlineNames.forEach((n) => claim(pascal(n), 'tabler-outline'));
filledNames.forEach((n) => claim(pascal(n) + 'Filled', 'tabler-filled'));
Object.keys(ALIASES).forEach((a) => claim(a, 'tabler-alias'));
CORE.forEach((c) => claim('IconDx' + c.name, 'dxbmark-core'));
const dataReg = new Set();
const claimData = (n) => {
  if (dataReg.has(n)) throw new Error('Data name collision ' + n);
  dataReg.add(n);
};
// 4. Icon records
const duoClass = (n) => ROLES.roles[n].c;
const hasDuo = (n) => duoClass(n) !== 'brand-excluded';
const records = [];
for (const n of outlineNames) {
  const C = pascal(n);
  const r = ROLES.roles[n];
  records.push({
    C,
    D: dataName(C),
    kind: 'tabler-outline',
    data: { id: n, o: OUT[n], ...(hasDuo(n) ? { r: { a: r.a, f: r.f } } : {}) },
  });
}
for (const n of filledNames) {
  const C = pascal(n) + 'Filled';
  records.push({ C, D: dataName(C), kind: 'tabler-filled', data: { id: n + '-filled', fl: FIL[n] } });
}
const coreMeta = [];
for (const c of CORE) {
  const C = 'IconDx' + c.name;
  const r = c.a ? { a: c.a, f: c.f || [] } : { a: ROLES.roles[c.tabler].a, f: ROLES.roles[c.tabler].f };
  const id = 'dx-' + c.name.replace(/[A-Z]/g, (m, i) => (i ? '-' : '') + m.toLowerCase());
  records.push({
    C,
    D: dataName(C),
    kind: 'dxbmark-core',
    core: c,
    data: { id, o: OUT[c.tabler], r, ...(FIL[c.tabler] ? { fl: FIL[c.tabler] } : {}) },
  });
  coreMeta.push({
    component: C,
    data: dataName(C),
    id,
    label: c.label,
    category: c.category,
    variants: ['outline', 'duotone', ...(FIL[c.tabler] ? ['filled'] : [])],
    source: `tabler:${c.tabler}`,
    roles: { ...r, source: c.a ? 'manual design pass 2026-12-10' : 'role engine' },
    provenance: {
      outline: 'unmodified Tabler geometry',
      duotone: 'Tabler geometry, DXBMARK colour roles (no geometry change)',
      filled: FIL[c.tabler] ? 'unmodified Tabler geometry' : null,
    },
  });
}
records.forEach((r) => claimData(r.D));
const variantsOfRec = (d) => [d.o && 'outline', d.o && d.r && 'duotone', d.fl && 'filled'].filter(Boolean);
for (const r of records)
  for (const v of variantsOfRec(r.data))
    if (!['outline', 'duotone', 'filled'].includes(v)) throw new Error('unknown variant ' + v);
// 5. Emit
fs.rmSync(DIST, { recursive: true, force: true });
const W = (rel, s) => {
  const f = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, s);
};
const HDR = `/* @dxbmark/icons ${VERSION}. MIT. Icon geometry: Tabler Icons ${PINNED} (MIT, Copyright (c) 2020-2026 Pawel Kuna). */\n`;
const J = (x) => JSON.stringify(x);
const requireCoreImport = (name, src) => {
  if (!/from '\.\.\/core\/render\.js';/.test(src))
    throw new Error(`Adapter ${name} no longer imports '../core/render.js': check the dist layout`);
  return src;
};
W(`${ESM}/core/render.js`, fs.readFileSync(path.join(ROOT, 'src/core/render.js'), 'utf8'));
W(`${ESM}/react/runtime.js`, fs.readFileSync(path.join(ROOT, 'src/adapters/react.js'), 'utf8'));
for (const a of ['vue', 'preact', 'react-native', 'element'])
  W(
    `${ESM}/${a}/index.js`,
    // Copied unchanged: dist/esm/<adapter>/index.js sits beside dist/esm/core/, so the adapters'
    // own "../core/render.js" import is already correct. Fail if that import ever changes.
    requireCoreImport(a, fs.readFileSync(path.join(ROOT, `src/adapters/${a}.js`), 'utf8')),
  );
W(`${ESM}/svelte/DxIcon.svelte`, fs.readFileSync(path.join(ROOT, 'src/adapters/svelte/DxIcon.svelte'), 'utf8'));
W(`${ESM}/svelte/index.js`, fs.readFileSync(path.join(ROOT, 'src/adapters/svelte/index.js'), 'utf8'));
const solidSrc = fs.readFileSync(path.join(ROOT, 'src/adapters/solid/index.jsx'), 'utf8');
W(`${ESM}/solid/index.jsx`, solidSrc);
W(
  `${ESM}/solid/index.js`,
  '/* Compiled by babel-preset-solid (generate: dom). Source: index.jsx */\n' +
    transformSync(solidSrc, {
      babelrc: false,
      configFile: false,
      presets: [['babel-preset-solid', { generate: 'dom' }]],
      filename: 'index.jsx',
    }).code,
);
W(`${ESM}/astro/DxIcon.astro`, fs.readFileSync(path.join(ROOT, 'src/adapters/astro/DxIcon.astro'), 'utf8'));
const idx = { outline: [], filled: [], alias: [], core: [], data: [] };
const dts = { outline: [], filled: [], alias: [], core: [], data: [] };
const vt = (vs) => vs.map((v) => J(v)).join(' | ');
for (const r of records) {
  W(`${ESM}/data/${r.D}.js`, `export default ${J(r.data)};\n`);
  const dir = r.kind === 'dxbmark-core' ? 'dx' : 'icons';
  W(
    `${ESM}/${dir}/${r.C}.js`,
    `import d from'../data/${r.D}.js';import{defineIcon as c}from'../react/runtime.js';export default /*@__PURE__*/c(d,${J(r.C)});\n`,
  );
  const vs = variantsOfRec(r.data);
  const key = r.kind === 'tabler-outline' ? 'outline' : r.kind === 'tabler-filled' ? 'filled' : 'core';
  idx[key].push(`export{default as ${r.C}}from'./${dir}/${r.C}.js';`);
  idx.data.push(`export{default as ${r.D}}from'./data/${r.D}.js';`);
  const doc =
    r.kind === 'dxbmark-core'
      ? `/** DXBMARK Core: ${r.core.label}. Variants: ${vs.join(', ')}. Geometry: Tabler "${r.core.tabler}". */\n`
      : '';
  dts[key].push(`${doc}export declare const ${r.C}: DxIcon<${vt(vs)}>;`);
  dts.data.push(`export declare const ${r.D}: IconData<${vt(vs)}>;`);
}
for (const [a, t] of Object.entries(ALIASES)) {
  idx.alias.push(`export{default as ${a}}from'./icons/${t}.js';`);
  dts.alias.push(`/** @deprecated Renamed upstream in Tabler. Use ${t}. */\nexport declare const ${a}: typeof ${t};`);
}
const RT = `export{createIcon,DxIcon,IconProvider,IconContext,DXBMARK_NAVY,DXBMARK_ORANGE}from'./react/runtime.js';\n`;
W(`${ESM}/outline.js`, HDR + idx.outline.join('\n'));
W(`${ESM}/filled.js`, HDR + idx.filled.join('\n'));
W(`${ESM}/core.js`, HDR + idx.core.join('\n') + '\n' + RT);
W(`${ESM}/index.js`, HDR + [...idx.outline, ...idx.filled, ...idx.alias, ...idx.core].join('\n') + '\n' + RT);
W(
  `${ESM}/data.js`,
  HDR +
    idx.data.join('\n') +
    `\nexport{variantsOf,defaultVariantOf,toSvg,DXBMARK_NAVY,DXBMARK_ORANGE}from'./core/render.js';\n`,
);
// Lucide compatibility
const lucideLines = [];
const lucideDts = [];
const lreg = new Set();
for (const m of LUCIDE_MAP) {
  if (!m.target) continue;
  const isDx = m.target.startsWith('IconDx:');
  const C = isDx ? 'IconDx' + m.target.slice(7) : m.target;
  const file = isDx ? `./dx/${C}.js` : `./icons/${C}.js`;
  if (!fs.existsSync(path.join(DIST, ESM, file))) throw new Error('Lucide target missing ' + C);
  for (const nm of [m.lucide, m.lucide + 'Icon']) {
    if (lreg.has(nm)) throw new Error('Lucide name collision ' + nm);
    lreg.add(nm);
    lucideLines.push(`export{default as ${nm}}from'${file}';`);
    lucideDts.push(
      `/** Lucide "${m.lucide}" -> ${C} (${m.match}) */\nexport declare const ${nm}: typeof import('./index.js').${C};`,
    );
  }
}
W(`${ESM}/lucide-compat.js`, HDR + lucideLines.join('\n'));
// SVG files and sprites (framework-independent: HTML, PHP, WordPress, Laravel, UltimaPress, design tools)
const strip = (s) => s.replace(/ class="[^"]*"| aria-hidden="true"| focusable="false"/g, '');
const sprite = (items) => `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">${items.join('')}</svg>\n`;
const toSymbol = (id, svg) =>
  svg
    .replace(
      /^<svg [^>]*?(viewBox="0 0 24 24")([^>]*)>/,
      (m, vb, rest) => `<symbol id="${id}" ${vb}${rest.replace(/ (width|height|xmlns)="[^"]*"/g, '')}>`,
    )
    .replace(/<\/svg>$/, '</symbol>');
const CSSP = 'var(--dx-primary, #0A1F46)',
  CSSS = 'var(--dx-secondary, #F97E1B)';
const sp = { outline: [], filled: [], duotone: [], dx: [] };
let duoFiles = 0;
for (const r of records) {
  const d = r.data;
  if (r.kind === 'tabler-outline') {
    const s = strip(toSvg(d));
    W(`svg/outline/${d.id}.svg`, s + '\n');
    sp.outline.push(toSymbol('tabler-' + d.id, s));
    if (d.r) {
      const s2 = strip(toSvg(d, { variant: 'duotone', primaryColor: CSSP, secondaryColor: CSSS }));
      W(`svg/duotone/${d.id}.svg`, s2 + '\n');
      sp.duotone.push(toSymbol('dx-duotone-' + d.id, s2));
      duoFiles++;
    }
  } else if (r.kind === 'tabler-filled') {
    const s = strip(toSvg(d));
    W(`svg/filled/${d.id.replace(/-filled$/, '')}.svg`, s + '\n');
    sp.filled.push(toSymbol('tabler-' + d.id, s));
  } else {
    const so = strip(toSvg(d));
    const sd = strip(toSvg(d, { variant: 'duotone', primaryColor: CSSP, secondaryColor: CSSS }));
    W(`svg/dxbmark/${d.id}.outline.svg`, so + '\n');
    W(`svg/dxbmark/${d.id}.duotone.svg`, sd + '\n');
    sp.dx.push(toSymbol(d.id, sd));
  }
}
W('sprite/tabler-outline.svg', sprite(sp.outline));
W('sprite/tabler-filled.svg', sprite(sp.filled));
W('sprite/tabler-duotone.svg', sprite(sp.duotone));
W('sprite/dxbmark.svg', sprite(sp.dx));
// Metadata and duotone coverage (opt-in, never imported by components)
const classCount = {};
outlineNames.forEach((n) => {
  const c = duoClass(n);
  classCount[c] = (classCount[c] || 0) + 1;
});
const TWO = new Set(['modifier', 'off-slash', 'content', 'marker', 'dot', 'detail', 'manual']);
const duo = {
  eligible: outlineNames.length - classCount['brand-excluded'],
  twoColour: outlineNames.filter((n) => TWO.has(duoClass(n))).length,
  tintOnly: classCount.tint || 0,
  singleColourAlternative: (classCount.mono || 0) + (classCount['uniform-mono'] || 0),
  excludedBrand: classCount['brand-excluded'],
  classes: classCount,
};
const metaList = outlineNames.map((n) => {
  const r = ROLES.roles[n];
  return {
    name: n,
    component: pascal(n),
    data: dataName(pascal(n)),
    category: META[n].category,
    tags: META[n].tags,
    filled: Boolean(FIL[n]),
    variants: ['outline', ...(hasDuo(n) ? ['duotone'] : [])],
    duotone: hasDuo(n) ? { class: r.c, accent: r.a, fill: r.f, accentInkRatio: r.ar, accentVisibleAt16: r.v16 } : null,
    trademark: META[n].category === 'Brand',
    source: 'tabler',
  };
});
const counts = {
  outline: outlineNames.length,
  filled: filledNames.length,
  upstreamTotal: outlineNames.length + filledNames.length,
  duotone: duo.eligible,
  dxbmarkCore: CORE.length,
  aliases: Object.keys(ALIASES).length,
  lucideNames: lreg.size,
  reactComponents: registry.size - 6,
  dataExports: dataReg.size,
  trademarkIcons: metaList.filter((m) => m.trademark).length,
  svgFiles: { outline: outlineNames.length, filled: filledNames.length, duotone: duoFiles, dxbmark: CORE.length * 2 },
};
const metadata = {
  package: { name: '@dxbmark/icons', version: VERSION },
  upstream: {
    package: '@tabler/icons',
    version: PINNED,
    licence: 'MIT',
    resolved: lock.resolved,
    integrity: lock.integrity,
  },
  counts,
  duotone: duo,
  aliases: ALIASES,
  dxbmark: coreMeta,
  lucide: LUCIDE_MAP,
  icons: metaList,
};
W('metadata/icons.json', JSON.stringify(metadata));
W(`${ESM}/metadata.js`, HDR + 'export default ' + JSON.stringify(metadata) + ';\n');
const tokens = {
  colour: { navy: '#0A1F46', orange: '#F97E1B', white: '#FFFFFF' },
  duotone: { primary: '#0A1F46', secondary: '#F97E1B', primaryOnDark: '#FFFFFF', fillOpacity: 0.16 },
  icon: { grid: 24, stroke: 2, sizes: [16, 20, 24, 32, 48, 64, 96, 192] },
};
W(
  `${ESM}/tokens.js`,
  `export const tokens=${J(tokens)};export const DXBMARK_NAVY='#0A1F46';export const DXBMARK_ORANGE='#F97E1B';export default tokens;\n`,
);
W(
  'tokens/tokens.css',
  `:root{--dx-navy:#0A1F46;--dx-orange:#F97E1B;--dx-primary:var(--dx-navy);--dx-secondary:var(--dx-orange)}\n[data-theme=dark],.dark{--dx-primary:#FFFFFF}\n`,
);
W('tokens/tokens.json', JSON.stringify(tokens, null, 2));
// Types
for (const f of fs.readdirSync(path.join(ROOT, 'src/types')))
  W(`types/${f}`, fs.readFileSync(path.join(ROOT, 'src/types', f), 'utf8'));
const imp = `import type { DxIcon, IconData } from './base.js';\nexport type { DxIcon, DxIconProps, IconProps, Icon, IconData, Variant, IconDefaults } from './base.js';\nexport { createIcon, DxIcon as DxIconComponent, IconProvider, IconContext, DXBMARK_NAVY, DXBMARK_ORANGE } from './base.js';\n`;
W(
  'types/index.d.ts',
  [
    [', DxIcon as DxIconComponent', ''],
    ['export { createIcon,', 'export { createIcon, DxIcon,'],
    [
      "import type { DxIcon, IconData } from './base.js';",
      "import type { DxIcon as DxIconType, IconData } from './base.js';",
    ],
    ['export type { DxIcon, ', 'export type { '],
  ].reduce((s, [from, to]) => replaceOnce(s, from, to, 'types/index.d.ts'), imp) +
    [...dts.outline, ...dts.filled, ...dts.alias, ...dts.core].join('\n').replace(/: DxIcon</g, ': DxIconType<') +
    '\n',
);
const sub = (lines) =>
  `import type { DxIcon as DxIconType } from './base.js';\nexport { createIcon, DxIcon, IconProvider, IconContext, DXBMARK_NAVY, DXBMARK_ORANGE } from './base.js';\n` +
  lines.join('\n').replace(/: DxIcon</g, ': DxIconType<') +
  '\n';
W('types/outline.d.ts', sub(dts.outline).replace(/^export \{ createIcon.*\n/m, ''));
W('types/filled.d.ts', sub(dts.filled).replace(/^export \{ createIcon.*\n/m, ''));
W('types/core.d.ts', sub(dts.core));
W(
  'types/data-index.d.ts',
  `import type { IconData } from './data.js';\nexport type { IconData, IconNode, Variant } from './data.js';\nexport { variantsOf, defaultVariantOf, toSvg, DXBMARK_NAVY, DXBMARK_ORANGE } from './svg-string.js';\n` +
    dts.data.join('\n') +
    '\n',
);
W('types/lucide-compat.d.ts', lucideDts.join('\n') + '\n');
W(
  'types/metadata.d.ts',
  `export interface IconMeta { name: string; component: string; data: string; category: string; tags: string[]; filled: boolean; variants: ('outline' | 'duotone')[]; duotone: { class: string; accent: number[]; fill: number[]; accentInkRatio: number; accentVisibleAt16: boolean | null } | null; trademark: boolean; source: 'tabler' }\ndeclare const metadata: { package: { name: string; version: string }; upstream: Record<string, string>; counts: Record<string, unknown>; duotone: Record<string, unknown>; aliases: Record<string, string>; dxbmark: unknown[]; lucide: unknown[]; icons: IconMeta[] };\nexport default metadata;\n`,
);
W(
  'types/tokens.d.ts',
  `export declare const tokens: { colour: { navy: string; orange: string; white: string }; duotone: { primary: string; secondary: string; primaryOnDark: string; fillOpacity: number }; icon: { grid: number; stroke: number; sizes: number[] } };\nexport declare const DXBMARK_NAVY = "#0A1F46";\nexport declare const DXBMARK_ORANGE = "#F97E1B";\nexport default tokens;\n`,
);
// Licence notices and provenance
fs.writeFileSync(
  path.join(PKG, 'THIRD_PARTY_NOTICES.md'),
  `# Third-party notices\n\n## Tabler Icons ${PINNED}\n\nSource: ${lock.resolved}\nIntegrity: ${lock.integrity}\n\nUsed for: all icon geometry in this package. Outline and filled icons are unmodified Tabler drawings. Duotone icons and DXBMARK Core icons use the same Tabler geometry with DXBMARK colour roles applied; no path was redrawn. DXBMARK does not claim exclusive ownership of any Tabler-derived drawing.\n\n\`\`\`\n${licence.trim()}\n\`\`\`\n\n## Brand icons\n\n${counts.trademarkIcons} icons (Tabler category "Brand") depict third-party trademarks. The MIT licence covers the drawings, not the trademarks. They are shipped in outline and filled form only: DXBMARK does not recolour them. Use them only to refer to the named product or company.\n\n## Framework adapter references\n\nThe Vue, Svelte, Solid, Preact and React Native adapters were written for this package. They follow the public component APIs of the official Tabler framework packages (MIT) for naming and props; no Tabler adapter source code is copied.\n`,
);
const prov = {
  generated: new Date((Number(process.env.SOURCE_DATE_EPOCH) || 1796860800) * 1000).toISOString().slice(0, 10),
  package: VERSION,
  upstream: metadata.upstream,
  files: {
    'icons.json': hash(path.join(UP, 'icons.json')),
    'tabler-nodes-outline.json': hash(path.join(UP, 'tabler-nodes-outline.json')),
    'tabler-nodes-filled.json': hash(path.join(UP, 'tabler-nodes-filled.json')),
    'roles.generated.json': hash(path.join(ROOT, 'sources/duotone/roles.generated.json')),
  },
  classes: {
    'unmodified-tabler (outline + filled)': counts.upstreamTotal,
    'tabler-geometry-with-dxbmark-colour-roles (duotone)': duo.eligible,
    'dxbmark-core (tabler geometry, manual colour roles)': CORE.length,
    'original-dxbmark-geometry': 0,
    'third-party-brand-marks (not recoloured)': counts.trademarkIcons,
    'compatibility-aliases': Object.keys(ALIASES).length + lreg.size,
    'designer-files-2025': 'excluded',
  },
  sourcePolicy:
    'Built only from the pinned Tabler Icons release above and the DXBMARK colour-role sources in this repository. No other design material is included.',
};
fs.writeFileSync(path.join(PKG, 'PROVENANCE.json'), JSON.stringify(prov, null, 2));
// Guard: no rejected design material and no unapproved variant anywhere
for (const f of ['esm/index.js', 'esm/data.js', 'types/base.d.ts', 'metadata/icons.json']) {
  const s = fs.readFileSync(path.join(DIST, f), 'utf8');
  if (/archive\/rejected|"signature"\s*[|:]|Interlock|Precision Line/.test(s))
    throw new Error('Rejected design reference in ' + f);
}
log(
  'outline',
  counts.outline,
  'filled',
  counts.filled,
  'duotone',
  duo.eligible,
  `(two-colour ${duo.twoColour}, tint ${duo.tintOnly}, single-colour ${duo.singleColourAlternative}, brand excluded ${duo.excludedBrand})`,
  'core',
  CORE.length,
  'aliases',
  counts.aliases,
  'lucide',
  lreg.size,
  'react names',
  counts.reactComponents,
  'data',
  counts.dataExports,
);
