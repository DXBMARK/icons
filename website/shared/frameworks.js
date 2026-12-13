/* DXBMARK Icons website: one list of frameworks, package managers and their code, shared by the landing page's
 * Developer Reference (at build time) and the Icon Explorer (in the browser). Every import and prop below exists in
 * @dxbmark/icons 1.0.0: entry points from package.json "exports", props from dist/types/base.d.ts and
 * dist/types/adapters.d.ts, Web Component attributes from dist/esm/element/index.js. The reference examples are the
 * ones reviewed in PR #10 and checked by tests/unit/frameworks-site.test.mjs. */

export const PKG = '@dxbmark/icons';

/** Brand marks: Simple Icons 16.41.0 (CC0 drawings, trademarks of their owners). ink: a black mark, drawn in the
 * page's text colour so it stays visible on dark surfaces. */
export const MARKS = {
  react: { title: 'React', hex: '#61DAFB' },
  nextdotjs: { title: 'Next.js', hex: '#000000', ink: true },
  vuedotjs: { title: 'Vue.js', hex: '#4FC08D' },
  nuxt: { title: 'Nuxt', hex: '#00DC82' },
  svelte: { title: 'Svelte', hex: '#FF3E00' },
  solid: { title: 'Solid', hex: '#2C4F7C' },
  preact: { title: 'Preact', hex: '#673AB8' },
  astro: { title: 'Astro', hex: '#BC52EE' },
  angular: { title: 'Angular', hex: '#0F0F11', ink: true },
  webcomponentsdotorg: { title: 'Web Components', hex: '#29ABE2' },
  html5: { title: 'HTML5', hex: '#E34F26' },
  svg: { title: 'SVG', hex: '#FFB13B' },
  npm: { title: 'npm', hex: '#CB3837' },
  pnpm: { title: 'pnpm', hex: '#F69220' },
  yarn: { title: 'Yarn', hex: '#2C8EBB' },
  bun: { title: 'Bun', hex: '#000000', ink: true },
};

export const PACKAGE_MANAGERS = [
  { id: 'npm', name: 'npm', mark: 'npm', command: `npm install ${PKG}` },
  { id: 'pnpm', name: 'pnpm', mark: 'pnpm', command: `pnpm add ${PKG}` },
  { id: 'yarn', name: 'Yarn', mark: 'yarn', command: `yarn add ${PKG}` },
  { id: 'bun', name: 'Bun', mark: 'bun', command: `bun add ${PKG}` },
];

// [id, full name, short label, marks, file, language, status key in release-facts.json, reference example]
export const FRAMEWORKS = [
  {
    id: 'react',
    name: 'React',
    short: 'React',
    marks: ['react'],
    file: 'App.tsx',
    lang: 'tsx',
    facts: ['React 19'],
    example: `import { IconServerCog, IconDxManagedHosting } from '${PKG}';

export function Status() {
  return (
    <>
      <IconServerCog size={20} />
      <IconDxManagedHosting variant="duotone" title="Managed hosting" />
    </>
  );
}`,
  },
  {
    id: 'next',
    name: 'Next.js',
    short: 'Next.js',
    marks: ['nextdotjs'],
    file: 'app/icons.tsx',
    lang: 'tsx',
    facts: ['Next.js'],
    example: `// Icons render in Server Components. Set defaults in a Client Component:
'use client';
import type { ReactNode } from 'react';
import { IconProvider } from '${PKG}';

export function Icons({ children }: { children: ReactNode }) {
  return <IconProvider value={{ variant: 'duotone', size: 20 }}>{children}</IconProvider>;
}`,
  },
  {
    id: 'vue',
    name: 'Vue and Nuxt',
    short: 'Vue / Nuxt',
    marks: ['vuedotjs', 'nuxt'],
    file: 'App.vue',
    lang: 'vue',
    facts: ['Vue 3.5', 'Nuxt'],
    example: `<script setup>
import { DxIcon } from '${PKG}/vue';
import { iconServerCog } from '${PKG}/data';
</script>

<template>
  <DxIcon :icon="iconServerCog" variant="duotone" :size="24" />
</template>`,
  },
  {
    id: 'svelte',
    name: 'Svelte',
    short: 'Svelte',
    marks: ['svelte'],
    file: 'App.svelte',
    lang: 'svelte',
    facts: ['Svelte'],
    example: `<script>
  import { DxIcon } from '${PKG}/svelte';
  import { iconServerCog } from '${PKG}/data';
</script>

<DxIcon icon={iconServerCog} variant="duotone" size={24} />`,
  },
  {
    id: 'solid',
    name: 'SolidJS',
    short: 'SolidJS',
    marks: ['solid'],
    file: 'App.tsx',
    lang: 'tsx',
    facts: ['SolidJS'],
    example: `import { DxIcon } from '${PKG}/solid';
import { iconServerCog } from '${PKG}/data';

<DxIcon icon={iconServerCog} variant="duotone" size={24} />;`,
  },
  {
    id: 'preact',
    name: 'Preact',
    short: 'Preact',
    marks: ['preact'],
    file: 'App.tsx',
    lang: 'tsx',
    facts: ['Preact'],
    example: `import { DxIcon } from '${PKG}/preact';
import { iconServerCog } from '${PKG}/data';

<DxIcon icon={iconServerCog} variant="duotone" size={24} />;`,
  },
  {
    id: 'astro',
    name: 'Astro',
    short: 'Astro',
    marks: ['astro'],
    file: 'index.astro',
    lang: 'astro',
    facts: ['Astro'],
    example: `---
import DxIcon from '${PKG}/astro';
import { iconHome } from '${PKG}/data';
---
<DxIcon icon={iconHome} variant="duotone" size={32} title="Home" />`,
  },
  {
    id: 'element',
    name: 'Web Component and Angular',
    short: 'Web / Angular',
    marks: ['webcomponentsdotorg', 'angular'],
    file: 'main.ts',
    lang: 'ts',
    facts: ['Web Component', 'Angular'],
    example: `import { registerIcons, defineDxIcon } from '${PKG}/element';
import { iconHome, iconDxCybersecurity } from '${PKG}/data';

registerIcons({ iconHome, iconDxCybersecurity }); // only these are bundled
defineDxIcon();

// <dx-icon name="home" size="32" label="Home"></dx-icon>
// <dx-icon name="dx-cybersecurity" variant="duotone"></dx-icon>`,
  },
  {
    id: 'html',
    name: 'HTML and sprites',
    short: 'HTML',
    marks: ['html5'],
    file: 'index.html',
    lang: 'html',
    facts: ['HTML'],
    example: `<!-- Copy node_modules/${PKG}/dist/sprite/tabler-outline.svg into your public assets -->
<svg width="24" height="24" aria-hidden="true">
  <use href="/icons/tabler-outline.svg#tabler-server"></use>
</svg>

<!-- Or use a single file: dist/svg/outline/server.svg -->
<img src="/icons/server.svg" width="24" height="24" alt="">`,
  },
  {
    id: 'server',
    name: 'SVG strings',
    short: 'SVG',
    marks: ['svg'],
    file: 'render.mjs',
    lang: 'js',
    facts: [],
    fallbackNote:
      'Framework-free. Works in Node.js, edge functions, PHP templates fed from a build step and e-mail generators.',
    example: `import { toSvg } from '${PKG}/svg-string';
import { iconHome } from '${PKG}/data';

const html = toSvg(iconHome, { size: 32, variant: 'duotone', title: 'Home' });`,
  },
];

const q = (v) => String(v).replace(/["\\]/g, '');

/** Per-icon code for the Explorer inspector. o: { component, data, id, file, dir, variant, core, size,
 * strokeWidth, colours: null | { primary, secondary }, title }. Only props that differ from the package defaults
 * are written: outline is the default variant, 2 the default stroke, and the brand colours the default palette. */
export function snippet(fw, o) {
  // Filled Tabler icons are their own components (IconHomeFilled); Core icons take variant="filled".
  const v = o.variant === 'duotone' || (o.variant === 'filled' && o.core) ? o.variant : '';
  const size = o.size || 24;
  const sw = o.strokeWidth && Number(o.strokeWidth) !== 2 ? o.strokeWidth : '';
  const colours = {};
  if (o.colours && v === 'duotone') {
    colours.primaryColor = o.colours.primary;
    colours.secondaryColor = o.colours.secondary;
  } else if (o.colours) colours.color = o.colours.primary;
  const props = [
    ['size', size, true],
    ['variant', v, false],
    ['strokeWidth', sw, true],
    ['color', colours.color, false],
    ['primaryColor', colours.primaryColor, false],
    ['secondaryColor', colours.secondaryColor, false],
    ['title', o.title, false],
  ].filter(([, val]) => val !== '' && val !== undefined && val !== null);
  const jsx = props.map(([k, val, num]) => (num ? ` ${k}={${val}}` : ` ${k}="${q(val)}"`)).join('');
  const vueProps = props.map(([k, val, num]) => (num ? ` :${kebab(k)}="${val}"` : ` ${kebab(k)}="${q(val)}"`)).join('');
  const D = o.data;
  switch (fw) {
    case 'react':
    case 'next':
      return `import { ${o.component} } from '${PKG}';\n\n<${o.component}${jsx} />`;
    case 'vue':
      return `<script setup>\nimport { DxIcon } from '${PKG}/vue';\nimport { ${D} } from '${PKG}/data';\n</script>\n\n<template>\n  <DxIcon :icon="${D}"${vueProps} />\n</template>`;
    case 'svelte':
      return `<script>\n  import { DxIcon } from '${PKG}/svelte';\n  import { ${D} } from '${PKG}/data';\n</script>\n\n<DxIcon icon={${D}}${jsx} />`;
    case 'solid':
    case 'preact':
      return `import { DxIcon } from '${PKG}/${fw}';\nimport { ${D} } from '${PKG}/data';\n\n<DxIcon icon={${D}}${jsx} />;`;
    case 'astro':
      return `---\nimport DxIcon from '${PKG}/astro';\nimport { ${D} } from '${PKG}/data';\n---\n<DxIcon icon={${D}}${jsx} />`;
    case 'element': {
      const attrs = props
        .filter(([k]) => k !== 'title')
        .map(([k, val]) => ` ${kebab(k)}="${q(val)}"`)
        .join('');
      return `import { registerIcons, defineDxIcon } from '${PKG}/element';\nimport { ${D} } from '${PKG}/data';\n\nregisterIcons({ ${D} });\ndefineDxIcon();\n\n// <dx-icon name="${q(o.id)}"${attrs}${o.title ? ` label="${q(o.title)}"` : ''}></dx-icon>`;
    }
    case 'html':
      return `<!-- File: node_modules/${PKG}/dist/svg/${o.dir}/${o.file} -->\n<img src="/icons/${o.file}" width="${size}" height="${size}" alt="">`;
    case 'server': {
      const opts = props.map(([k, val, num]) => `${k}: ${num ? val : `'${q(val)}'`}`).join(', ');
      return `import { toSvg } from '${PKG}/svg-string';\nimport { ${D} } from '${PKG}/data';\n\nconst svg = toSvg(${D}, { ${opts} });`;
    }
    default:
      return '';
  }
}
const kebab = (k) => k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
