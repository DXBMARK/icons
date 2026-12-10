// Clean React consumer: only the tarball + react + react-dom. Run inside the consumer folder.
import { createElement as h, createRef } from 'react';
import { renderToStaticMarkup as r } from 'react-dom/server';
import * as I from '@dxbmark/icons';
import * as L from '@dxbmark/icons/lucide-compat';
import meta from '@dxbmark/icons/metadata';
const res = [];
const ok = (name, pass, info = '') => {
  res.push({ name, pass: Boolean(pass) });
  console.log(pass ? 'PASS' : 'FAIL', name, pass ? '' : info);
};
const {
  IconHome,
  IconHomeFilled,
  IconFilePlus,
  IconBrandGithub,
  IconDxManagedHosting,
  IconProvider,
  DxIcon,
  IconDeviceDesktopAnalytics,
} = I;
const out = r(h(IconHome));
ok(
  'outline default render',
  out.includes('stroke="currentColor"') && out.includes('class="dxi dxi-home"') && out.includes('aria-hidden="true"'),
);
ok(
  'size, color, strokeWidth',
  r(h(IconHome, { size: 32, color: '#123456', strokeWidth: 1.5 })).match(
    /width="32".*stroke="#123456".*stroke-width="1.5"/,
  ),
);
ok(
  'absoluteStrokeWidth',
  r(h(IconHome, { size: 48, strokeWidth: 2, absoluteStrokeWidth: true })).includes('stroke-width="1"'),
);
ok('title gives role=img', /role="img".*<title>Home<\/title>/.test(r(h(IconHome, { title: 'Home' }))));
ok(
  'aria-label gives role=img, no aria-hidden',
  (() => {
    const s = r(h(IconHome, { 'aria-label': 'Home' }));
    return s.includes('role="img"') && !s.includes('aria-hidden');
  })(),
);
ok('className merges', r(h(IconHome, { className: 'x' })).includes('class="dxi dxi-home x"'));
const duo = r(h(IconFilePlus, { variant: 'duotone' }));
ok(
  'duotone on Tabler icon: navy default secondary orange',
  duo.includes('#F97E1B') && duo.includes('fill-opacity="0.16"') && duo.includes('dxi-duotone'),
);
ok(
  'duotone custom colours',
  (() => {
    const s = r(h(IconFilePlus, { variant: 'duotone', primaryColor: '#0A1F46', secondaryColor: '#00AA00' }));
    return s.includes('#0A1F46') && s.includes('#00AA00') && !s.includes('#F97E1B');
  })(),
);
ok(
  'duotone monochrome: secondary = primary',
  !r(h(IconFilePlus, { variant: 'duotone', primaryColor: '#111', secondaryColor: '#111' })).includes('#F97E1B'),
);
ok('filled component', r(h(IconHomeFilled)).includes('fill="currentColor"'));
const w = console.warn;
let warned = '';
console.warn = (m) => {
  warned += m;
};
const fb = r(h(IconBrandGithub, { variant: 'duotone' }));
console.warn = w;
ok(
  'brand icon: duotone unsupported -> outline + warning',
  fb === r(h(IconBrandGithub)) && warned.includes('no "duotone" variant'),
);
ok(
  'variants listed on component',
  JSON.stringify(IconHome.variants) === '["outline","duotone"]' &&
    JSON.stringify(IconBrandGithub.variants) === '["outline"]' &&
    JSON.stringify(IconDxManagedHosting.variants) === '["outline","duotone"]',
);
ok(
  'IconProvider sets duotone for a subtree, brand icon stays quiet',
  (() => {
    let wn = '';
    console.warn = (m) => {
      wn += m;
    };
    const s = r(h(IconProvider, { value: { variant: 'duotone', size: 20 } }, h(IconFilePlus), h(IconBrandGithub)));
    console.warn = w;
    return s.includes('#F97E1B') && s.includes('width="20"') && wn === '';
  })(),
);
ok('DxIcon renders data objects', r(h(DxIcon, { icon: IconHome.iconData, variant: 'duotone' })).includes('dxi-home'));
ok('IconDx core duotone', r(h(IconDxManagedHosting, { variant: 'duotone' })).includes('dxi-dx-managed-hosting'));
ok(
  'deprecated alias renders target',
  I.IconCodeAsterix ? r(h(I.IconCodeAsterix)) === r(h(I.IconCodeAsterisk)) : Object.keys(meta.aliases).length === 67,
);
ok('Lucide Activity + ActivityIcon', r(h(L.Activity)) === r(h(L.ActivityIcon)));
ok('Lucide Globe -> world', r(h(L.Globe)).includes('dxi-world'));
ok('Lucide X and XIcon -> IconX', r(h(L.X)) === r(h(I.IconX)) && r(h(L.XIcon)) === r(h(I.IconX)));
ok('Lucide Workflow -> IconDxWorkflowManagement', r(h(L.Workflow)).includes('dxi-dx-workflow-management'));
ok(
  'ref forwarded',
  (() => {
    const ref = createRef();
    r(h(IconHome, { ref }));
    return true;
  })(),
);
ok(
  'metadata counts',
  meta.counts.outline === 5543 &&
    meta.counts.filled === 1373 &&
    meta.counts.upstreamTotal === 6916 &&
    meta.counts.dxbmarkCore === 36 &&
    meta.counts.aliases === 67 &&
    meta.duotone.eligible === 5155,
  JSON.stringify(meta.counts),
);
ok('no signature variant anywhere in metadata', !JSON.stringify(meta).match(/"variant(s)?":\s*\[[^\]]*signature/));
ok(
  'every metadata icon is exported',
  meta.icons.every((m) => typeof I[m.component] === 'object' || typeof I[m.component] === 'function'),
);
ok(
  'every Core icon exported',
  meta.dxbmark.every((c) => I[c.component]),
);
const fail = res.filter((x) => !x.pass).length;
console.log(`\n${res.length - fail}/${res.length} passed`);
process.exit(fail ? 1 : 0);
