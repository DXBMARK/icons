// Native adapter tests in a clean consumer. Each adapter renders the same icons; output is compared with the core renderer.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { iconHome, iconFilePlus, iconDxManagedHosting, iconBrandGithub, toSvg } from '@dxbmark/icons/data';
const require = createRequire(import.meta.url);
const res = [];
const ok = (n, p, info = '') => {
  res.push({ n, p: Boolean(p) });
  console.log(p ? 'PASS' : 'FAIL', n, p ? '' : info);
};
const pkgDir = path.dirname(require.resolve('@dxbmark/icons/package.json'));
const norm = (s) =>
  s
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/ data-v-[^ >]*/g, '')
    .replace(/\s+/g, ' ');
// Solid's SSR adds data-hk hydration keys to dynamic elements: ignore them when comparing geometry.
const paths = (s) =>
  (s.match(/<path [^>]*>/g) || [])
    .map((p) =>
      p
        .replace(/ data-hk="[^"]*"/g, '')
        .replace(/\/?>$/, '')
        .trim(),
    )
    .join('|');
const ref = (icon, o) => paths(toSvg(icon, o));
// Vue (also Nuxt)
{
  const { createSSRApp, h } = await import('vue');
  const { renderToString } = await import('vue/server-renderer');
  const { DxIcon } = await import('@dxbmark/icons/vue');
  const s = await renderToString(
    createSSRApp({
      render: () => h(DxIcon, { icon: iconFilePlus, variant: 'duotone', size: 32, title: 'Add file', class: 'x' }),
    }),
  );
  ok(
    'vue: duotone SSR',
    s.includes('#F97E1B') &&
      s.includes('width="32"') &&
      s.includes('<title>Add file</title>') &&
      s.includes('dxi-file-plus') &&
      s.includes(' x'),
    s.slice(0, 200),
  );
  ok('vue: same paths as core renderer', paths(s) === ref(iconFilePlus, { variant: 'duotone', size: 32 }));
  const s2 = await renderToString(
    createSSRApp({ render: () => h(DxIcon, { icon: iconBrandGithub, variant: 'duotone' }) }),
  );
  ok('vue: brand falls back to outline', !s2.includes('#F97E1B'));
}
// Preact
{
  const { h } = await import('preact');
  const { renderToString } = await import('preact-render-to-string');
  const { DxIcon } = await import('@dxbmark/icons/preact');
  const s = renderToString(h(DxIcon, { icon: iconDxManagedHosting, variant: 'duotone', 'aria-label': 'Hosting' }));
  ok(
    'preact: duotone render + aria-label',
    s.includes('#F97E1B') && s.includes('role="img"') && !s.includes('aria-hidden'),
  );
  ok('preact: same paths as core renderer', paths(s) === ref(iconDxManagedHosting, { variant: 'duotone' }));
}
// Svelte 5: compile the shipped component for the server, then render
{
  const { compile } = await import('svelte/compiler');
  const { render } = await import('svelte/server');
  const dir = path.join(pkgDir, 'dist/esm/svelte');
  const src = fs.readFileSync(path.join(dir, 'DxIcon.svelte'), 'utf8');
  const out = compile(src, { generate: 'server', filename: 'DxIcon.svelte' }).js.code;
  const tmp = path.join(dir, '.test-DxIcon.server.js');
  fs.writeFileSync(tmp, out);
  const C = (await import(pathToFileURL(tmp).href)).default;
  fs.rmSync(tmp);
  const { body } = render(C, { props: { icon: iconFilePlus, variant: 'duotone', title: 'Home' } });
  ok(
    'svelte 5: compile + SSR duotone',
    body.includes('dxi-file-plus') && body.includes('<title>Home</title>') && body.includes('#F97E1B'),
    body.slice(0, 200),
  );
  ok(
    'svelte 5: same paths as core renderer',
    paths(body) === ref(iconFilePlus, { variant: 'duotone', title: 'Home' }),
    paths(body) + ' vs ' + ref(iconHome, { variant: 'duotone' }),
  );
  const sh = render(C, {
    props: {
      icon: {
        id: 'shapes',
        o: [
          ['circle', { cx: 12, cy: 12, r: 9 }],
          ['rect', { x: 4, y: 4, width: 6, height: 6 }],
          ['path', { d: 'M1 1h2', onclick: 'x()' }],
        ],
      },
    },
  }).body;
  ok(
    'svelte 5: renders circle and rect, drops unsafe attributes',
    sh.includes('<circle') && sh.includes('<rect') && !sh.includes('onclick'),
    sh.slice(0, 300),
  );
  const cdom = compile(src, { generate: 'client', filename: 'DxIcon.svelte' });
  ok('svelte 5: client compile', cdom.js.code.length > 100);
}
// SolidJS: compile the shipped JSX source for SSR with the official preset, then render
{
  const { transformSync } = await import('@babel/core');
  const dir = path.join(pkgDir, 'dist/esm/solid');
  const src = fs.readFileSync(path.join(dir, 'index.jsx'), 'utf8');
  const code = transformSync(src, {
    babelrc: false,
    configFile: false,
    filename: 'index.jsx',
    presets: [[require.resolve('babel-preset-solid'), { generate: 'ssr', hydratable: false }]],
  }).code;
  const tmp = path.join(dir, '.test-ssr.js');
  fs.writeFileSync(tmp, code);
  const S = await import(pathToFileURL(tmp).href);
  fs.rmSync(tmp);
  const { renderToString, createComponent } = await import('solid-js/web');
  const s = renderToString(() => createComponent(S.DxIcon, { icon: iconFilePlus, variant: 'duotone', size: 20 }));
  ok(
    'solid: SSR duotone',
    s.includes('#F97E1B') && s.includes('width="20"') && s.includes('dxi-file-plus'),
    s.slice(0, 200),
  );
  ok('solid: same paths as core renderer', paths(s) === ref(iconFilePlus, { variant: 'duotone', size: 20 }));
  const ss = renderToString(() =>
    createComponent(S.DxIcon, {
      icon: {
        id: 'shapes',
        o: [
          ['circle', { cx: 12, cy: 12, r: 9 }],
          ['rect', { x: 4, y: 4, width: 6, height: 6 }],
          ['path', { d: 'M1 1h2', onclick: 'x()' }],
        ],
      },
    }),
  );
  ok(
    'solid: renders circle and rect, drops unsafe attributes',
    ss.includes('<circle') && ss.includes('<rect') && !ss.includes('onclick'),
    ss.slice(0, 300),
  );
  const dom = fs.readFileSync(path.join(dir, 'index.js'), 'utf8');
  ok('solid: precompiled DOM build shipped', dom.includes('solid-js/web'));
}
// Web Component <dx-icon> in jsdom (Angular, Astro islands, plain HTML)
{
  const { JSDOM } = await import('jsdom');
  const dom = new JSDOM('<!doctype html><body></body>');
  Object.assign(globalThis, {
    window: dom.window,
    document: dom.window.document,
    HTMLElement: dom.window.HTMLElement,
    customElements: dom.window.customElements,
  });
  const E = await import('@dxbmark/icons/element');
  E.registerIcons({ iconHome, iconFilePlus });
  E.defineDxIcon();
  document.body.innerHTML =
    '<dx-icon name="file-plus" variant="duotone" size="40" label="Add"></dx-icon><dx-icon name="home"></dx-icon><dx-icon name="not-registered"></dx-icon>';
  const els = document.querySelectorAll('dx-icon');
  ok(
    'element: renders registered icons',
    els[0].innerHTML.includes('#F97E1B') &&
      els[0].innerHTML.includes('width="40"') &&
      els[0].querySelector('title').textContent === 'Add' &&
      els[1].innerHTML.includes('dxi-home') &&
      els[2].innerHTML === '',
  );
  els[1].setAttribute('variant', 'duotone');
  ok('element: re-renders on attribute change', els[1].innerHTML.includes('dxi-duotone'));
}
// React Native: react-native-svg replaced by a stand-in that records props (mock test, not a device test)
{
  const mock = path.join(process.cwd(), 'node_modules/react-native-svg');
  fs.mkdirSync(mock, { recursive: true });
  fs.writeFileSync(
    path.join(mock, 'package.json'),
    '{"name":"react-native-svg","version":"0.0.0-mock","type":"module","main":"index.js"}',
  );
  fs.writeFileSync(
    path.join(mock, 'index.js'),
    "import{createElement as h}from'react';export default function Svg(p){return h('rn-svg',{'data-props':JSON.stringify({...p,children:undefined})},p.children)}export function Path(p){return h('rn-path',{'data-props':JSON.stringify(p)})}",
  );
  const { createElement: h } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { DxIcon } = await import('@dxbmark/icons/react-native');
  const s = renderToStaticMarkup(
    h(DxIcon, { icon: iconFilePlus, variant: 'duotone', size: 28, accessibilityLabel: 'Add file' }),
  ).replace(/&quot;/g, '"');
  ok(
    'react-native (mock): camelCase props, colours, size',
    s.includes('"strokeWidth":2') &&
      s.includes('"fillOpacity":"0.16"') &&
      s.includes('"width":28') &&
      s.includes('#F97E1B') &&
      !s.includes('aria-hidden') &&
      s.includes('"accessible":true'),
  );
  fs.rmSync(mock, { recursive: true });
}
// Astro: the component is a thin wrapper over toSvg; check the shipped file and the function it calls
{
  const a = fs.readFileSync(path.join(pkgDir, 'dist/esm/astro/DxIcon.astro'), 'utf8');
  ok(
    'astro: component file imports core toSvg',
    a.includes('import { toSvg } from "../core/render.js"') && a.includes('set:html={toSvg(icon'),
  );
}
const f = res.filter((x) => !x.p).length;
console.log(`\n${res.length - f}/${res.length} passed`);
process.exit(f ? 1 : 0);
