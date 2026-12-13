/* DXBMARK Icons website: the Developer Reference sections on the landing page, in order. Every example uses only
 * entry points, components, props and types that exist in @dxbmark/icons 1.0.0 (package.json "exports",
 * dist/types/*.d.ts); tests/unit/reference-site.test.mjs checks each import against the built package. Wording follows
 * README.md, which stays the complete reference. */
import { PKG } from './shared/frameworks.js';

const README = 'https://github.com/DXBMARK/icons#';

export const SECTIONS = [
  { id: 'ref-install', title: 'Installation' },
  { id: 'ref-frameworks', title: 'Framework' },
  { id: 'ref-quick-start', title: 'Quick start' },
  { id: 'ref-variants', title: 'Icon variants' },
  { id: 'ref-customise', title: 'Customisation' },
  { id: 'ref-typescript', title: 'TypeScript' },
  { id: 'ref-accessibility', title: 'Accessibility' },
  { id: 'ref-imports', title: 'Imports and tree shaking' },
  { id: 'ref-complete', title: 'Complete reference' },
];

/** Code examples shown in fixed panels (the framework examples live in shared/frameworks.js). */
export const EXAMPLES = {
  quickStart: {
    name: 'React',
    marks: ['react'],
    file: 'Status.tsx',
    lang: 'tsx',
    code: `import { IconServerCog, IconCloud } from '${PKG}';

export function Status() {
  return (
    <p>
      <IconServerCog size={20} /> Server settings
      <IconCloud size={20} stroke={1.5} title="Cloud" />
    </p>
  );
}`,
  },
  variants: {
    name: 'Variants',
    marks: ['react'],
    file: 'Variants.tsx',
    lang: 'tsx',
    code: `import { IconShieldLock, IconHomeFilled, IconDxWebApplications } from '${PKG}';

<IconShieldLock />;                         // Technology Outline (the default)
<IconShieldLock variant="duotone" />;       // Premium Duotone
<IconHomeFilled />;                         // Filled: its own component
<IconDxWebApplications variant="filled" />; // DXBMARK Core with a filled variant`,
  },
  customise: {
    name: 'Colour roles',
    marks: ['react'],
    file: 'Brand.tsx',
    lang: 'tsx',
    code: `import { IconShieldLock } from '${PKG}';

// Brand: the default secondary colour is DXBMARK Orange
<IconShieldLock variant="duotone" primaryColor="#0A1F46" />;

// Your own palette, size and line weight
<IconShieldLock variant="duotone" primaryColor="#2563EB" secondaryColor="#10B981" size={32} strokeWidth={1.5} />;`,
  },
  tokens: {
    name: 'CSS tokens',
    marks: ['html5'],
    file: 'styles.css',
    lang: 'css',
    code: `@import '${PKG}/tokens.css';

.dark { --dx-primary: #FFFFFF; }
.campaign { --dx-primary: #0A1F46; --dx-secondary: #F97E1B; }`,
  },
  typescript: {
    name: 'TypeScript',
    marks: ['react'],
    file: 'Toolbar.tsx',
    lang: 'tsx',
    code: `import type { IconProps, Variant } from '${PKG}';
import { IconServerCog } from '${PKG}';

const defaults: IconProps = { size: 20, strokeWidth: 1.5 };
const variants: Variant[] = IconServerCog.variants; // ['outline', 'duotone']

<IconServerCog {...defaults} variant="duotone" />;
// An unsupported variant is a type error: each icon lists its own variants.`,
  },
  accessibility: {
    name: 'Accessible names',
    marks: ['react'],
    file: 'Settings.tsx',
    lang: 'tsx',
    code: `import { IconSettings, IconDxBackup } from '${PKG}';

<button aria-label="Open settings"><IconSettings /></button>; // named by the button
<IconDxBackup title="Daily backup enabled" />;                // role="img" with a name`,
  },
  imports: {
    name: 'Entry points',
    marks: ['react'],
    file: 'imports.ts',
    lang: 'ts',
    code: `import { IconServerCog } from '${PKG}';             // all icons, tree-shaken by your bundler
import { IconDxBackup } from '${PKG}/core';         // DXBMARK Core only
import IconCloud from '${PKG}/icons/IconCloud';     // one icon by path
import { iconServerCog } from '${PKG}/data';        // framework-free data
import { toSvg } from '${PKG}/svg-string';          // SVG strings on the server`,
  },
};

export const LINKS = {
  readme: `${README}readme`,
  installation: `${README}installation`,
  react: `${README}react`,
  frameworks: `${README}other-frameworks`,
  colour: `${README}colour-roles`,
  accessibility: `${README}accessibility`,
  bundle: `${README}bundle-size`,
  lucide: `${README}migrating-from-lucide`,
};
