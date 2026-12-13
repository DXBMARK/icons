<!-- Generated from README.template.md by scripts/readme-assets/build-readme.mjs. Do not edit by hand. -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/hero-dark.png">
    <img alt="DXBMARK Icons: every icon your product needs, one install. npm install @dxbmark/icons" src=".github/assets/hero-light.png" width="100%">
  </picture>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@dxbmark/icons"><img alt="npm version" src="https://img.shields.io/npm/v/@dxbmark/icons?color=F97E1B&labelColor=0A1F46&label=npm"></a>
  <a href="https://www.npmjs.com/package/@dxbmark/icons"><img alt="Install size" src="https://img.shields.io/npm/unpacked-size/@dxbmark/icons?color=F97E1B&labelColor=0A1F46&label=install%20size"></a>
  <a href="./LICENSE"><img alt="Licence: MIT" src="https://img.shields.io/badge/licence-MIT-F97E1B?labelColor=0A1F46"></a>
  <a href="https://github.com/DXBMARK/icons/actions/workflows/ci.yml"><img alt="CI status" src="https://github.com/DXBMARK/icons/actions/workflows/ci.yml/badge.svg"></a>
  <img alt="TypeScript declarations included" src="https://img.shields.io/badge/TypeScript-included-F97E1B?labelColor=0A1F46">
</p>

<p align="center">
  <b>A unified, self-contained SVG icon library built on <a href="https://tabler.io/icons">Tabler Icons</a>.</b><br>
  The complete Tabler catalogue, the DXBMARK Core collection and Premium Duotone variants, with Lucide compatibility. One package. One install.
</p>

<p align="center">
  <a href="https://dxbmark.github.io/icons/">Documentation and Icon Explorer</a> ·
  <a href="#installation">Installation</a> ·
  <a href="#react">React</a> ·
  <a href="#without-react">Without React</a> ·
  <a href="#other-frameworks">Other frameworks</a> ·
  <a href="#colour-roles">Colour roles</a> ·
  <a href="#dxbmark-core">DXBMARK Core</a> ·
  <a href="#migrating-from-lucide">Lucide</a> ·
  <a href="#licence-and-credits">Licence</a>
</p>

---

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/stats-dark.png">
  <img alt="5,543 Technology Outline icons, 4,017 two-colour Premium Duotone icons, 1,373 Tabler Filled icons, 36 DXBMARK Core icons" src=".github/assets/stats-light.png" width="100%">
</picture>

## Built on Tabler Icons

Every outline and filled icon in this package comes from [Tabler Icons](https://github.com/tabler/tabler-icons) 3.56.0, an MIT-licensed set by Paweł Kuna and contributors. We generate that catalogue into our own package at build time, add the DXBMARK Core collection and Premium Duotone colour roles on the same geometry, and ship everything as one install. Tabler artwork is not redrawn: problems with an original drawing belong upstream.

## Why DXBMARK Icons

- **One install, no extra icon libraries.** You never install `@tabler/icons` or `lucide-react` alongside it.
- **Only what you import ships.** Every icon is its own ES module. In our acceptance test one icon adds 2,261 B (gzip) and a 25-icon dashboard 3,857 B. Named imports never pull in the full catalogue.
- **Two approved design directions on one geometry.** Technology Outline for interfaces, Premium Duotone for brand and marketing work, on the same 24 px grid. Every non-brand icon has a Duotone variant: 4,017 in two colours, 200 with a tint and 938 in a single colour.
- **Works with or without React.** React components, tested adapters for other frameworks, SVG files, SVG sprites, Iconify JSON, metadata and brand tokens all come from the same install.
- **Typed and predictable.** TypeScript declarations for every export. Supported variants are explicit, and an unsupported variant is a compile-time error.
- **Accessible by default.** Icons are decorative unless you give them a name, in which case they become `role="img"` with a proper title.

| In the package | Count |
| --- | --- |
| Tabler outline icons | 5,543 |
| Tabler filled icons | 1,373 |
| DXBMARK Core icons | 36 |
| Premium Duotone, two-colour | 4,017 |
| Premium Duotone, tint (navy line on an orange tint) | 200 |
| Premium Duotone, single-colour (too simple to split) | 938 |
| Premium Duotone variants in all | 5,155: every outline icon except the 388 brand marks |
| React component exports | 7,019 |
| Lucide compatibility | 97 icons, 194 names |
| SVG files | 12,143 |
| Package size | 3.3 MB compressed, 25.2 MB installed |

## Installation

```bash
npm install @dxbmark/icons
```

```bash
pnpm add @dxbmark/icons
yarn add @dxbmark/icons
bun add @dxbmark/icons
```

React, Vue, Svelte, SolidJS, Preact and react-native-svg are optional peer dependencies. Install only the one your project already uses. Nothing else is needed.

Tested with Node.js 22 (CI matrix also runs 24 and 26), TypeScript 7.0.2 (strict, Bundler and NodeNext) and React 19.3, Next.js 16.5.1, Vue 3.5, Nuxt 4.7, Svelte 5.60, SolidJS 1.9, Preact 11.3, Astro 7.4 and Angular 22.3 (Web Component).

## React

```jsx
import { IconServerCog, IconCloud, IconDxManagedHosting } from '@dxbmark/icons';

export function Status() {
  return (
    <>
      <IconServerCog size={20} />
      <IconCloud size={20} stroke={1.5} />
      <IconServerCog variant="duotone" title="Server settings" />
      <IconDxManagedHosting variant="duotone" />
    </>
  );
}
```

Icons work in React Server Components. To set defaults for a part of your page, wrap it in `IconProvider` inside a Client Component:

```jsx
'use client';
import { IconProvider } from '@dxbmark/icons';

<IconProvider value={{ variant: 'duotone', size: 20 }}>{children}</IconProvider>
```

### Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `size` | `number \| string` | `24` | Width and height. A number, or a CSS length such as `"1em"` or `"2rem"`. Invalid values fall back to 24. |
| `color` | `string` | `currentColor` | Stroke colour for outline, fill colour for filled icons. |
| `stroke` / `strokeWidth` | `number` | `2` | Line weight on the 24 px grid. |
| `absoluteStrokeWidth` | `boolean` | `false` | Keeps the visible line weight constant at any size. With a relative size such as `"1em"` it uses `vector-effect: non-scaling-stroke`. |
| `title` | `string` | | Gives the icon an accessible name and `role="img"`. |
| `className` | `string` | | Passed to the `<svg>`. |
| `variant` | `'outline' \| 'duotone' \| 'filled'` | `'outline'` | Each icon lists its variants in its type and on `Component.variants`. |
| `primaryColor` | `string` | `currentColor` | Duotone structure colour. |
| `secondaryColor` | `string` | `#F97E1B` | Duotone accent colour. |
| `ref` and any SVG attribute | | | Forwarded to the `<svg>` element. |

Colours that would load an external resource or run code are ignored. See [SECURITY.md](./SECURITY.md#rendering-untrusted-input).

An unsupported `variant` is rejected by TypeScript. At runtime it falls back to the default variant and warns once in development. Brand icons have no duotone variant.

### Entry points

| Import | Contents | Needs React |
| --- | --- | --- |
| `@dxbmark/icons` | All Tabler icons (`IconName`, `IconNameFilled`) and DXBMARK Core (`IconDx*`) | Yes |
| `@dxbmark/icons/outline` | Tabler outline icons only | Yes |
| `@dxbmark/icons/filled` | Tabler filled icons only | Yes |
| `@dxbmark/icons/core` | DXBMARK Core only | Yes |
| `@dxbmark/icons/icons/IconServerCog`, `@dxbmark/icons/dx/IconDxBackup` | One icon by path, as a default export. Useful when a development server is slow to load the full index | Yes |
| `@dxbmark/icons/lucide-compat` | Lucide names mapped to equivalent icons | Yes |
| `@dxbmark/icons/data` | Framework-free icon data (`iconServerCog`) | No |
| `@dxbmark/icons/svg-string` | `toSvg()` for SVG strings on the server | No |
| `@dxbmark/icons/vue`, `/nuxt`, `/svelte`, `/solid`, `/preact`, `/element`, `/astro`, `/react-native` | Framework adapters (see the support table) | Their framework |
| `@dxbmark/icons/svg/<set>/<name>.svg` | SVG files | No |
| `@dxbmark/icons/sprite/<set>.svg` | SVG sprites | No |
| `@dxbmark/icons/iconify/<set>.json` | Iconify icon sets | No |
| `@dxbmark/icons/metadata`, `/metadata.json` | Names, tags, categories, provenance | No |
| `@dxbmark/icons/tokens`, `/tokens.css` | Brand colours and icon tokens | No |

## Without React

The SVG files, sprites and Iconify sets work anywhere: plain HTML, PHP, Laravel, WordPress, design tools and any bundler. Serve them from your own site. Never link to `node_modules` from a page.

**With a bundler (Vite, webpack, Next.js and others)**, import the file and let the bundler copy and fingerprint it:

```js
import serverUrl from '@dxbmark/icons/svg/outline/server.svg?url'; // Vite
// webpack 5: new URL('@dxbmark/icons/svg/outline/server.svg', import.meta.url)

document.querySelector('#status').src = serverUrl;
```

**Without a bundler**, copy the icons you need into your public assets during your build:

```json
{
  "scripts": {
    "icons": "mkdir -p public/icons && cp node_modules/@dxbmark/icons/dist/sprite/tabler-outline.svg public/icons/"
  }
}
```

```html
<!-- Include the sprite once, then reference any icon by id -->
<svg width="24" height="24" aria-hidden="true">
  <use href="/icons/tabler-outline.svg#tabler-server"></use>
</svg>
```

| Set | SVG folder | Sprite | Symbol id |
| --- | --- | --- | --- |
| Tabler outline | `svg/outline/` | `sprite/tabler-outline.svg` | `tabler-<name>` |
| Tabler duotone | `svg/duotone/` | `sprite/tabler-duotone.svg` | `tabler-<name>` |
| Tabler filled | `svg/filled/` | `sprite/tabler-filled.svg` | `tabler-<name>` |
| DXBMARK Core | `svg/dxbmark/dx-<name>.<variant>.svg` | `sprite/dxbmark.svg` | `dx-<name>` |

Iconify-compatible tools can load `iconify/tabler-outline.json` and `iconify/tabler-filled.json`.

## Other frameworks

```js
import { iconServerCog } from '@dxbmark/icons/data';
import { DxIcon } from '@dxbmark/icons/vue'; // also /svelte, /solid, /preact
```

```vue
<DxIcon :icon="iconServerCog" variant="duotone" :size="24" />
```

Every adapter takes `icon` plus the same props as React. `@dxbmark/icons/element` registers a `<dx-icon>` Web Component for plain HTML and Angular.

| Framework | Import | Status |
| --- | --- | --- |
| React 19 | `@dxbmark/icons` | Tested: server rendering, every component and variant, path imports |
| Next.js 16.5 (App Router) | `@dxbmark/icons` | Tested: production build, Server and Client Components |
| Vue 3.5 | `@dxbmark/icons/vue` | Tested: server rendering |
| Nuxt 4.7 | `@dxbmark/icons/vue` | Tested: static generation (nuxi generate) |
| Svelte 5 | `@dxbmark/icons/svelte` | Tested: server and client compile, server rendering |
| SolidJS 1.9 | `@dxbmark/icons/solid` | Tested: server compile and render |
| Preact 11 | `@dxbmark/icons/preact` | Tested: render to string, accessible names |
| Astro 7.4 | `@dxbmark/icons/astro` | Tested: production build, no client JavaScript |
| Angular 22.3 | `@dxbmark/icons/element` | Tested: production build with the Web Component. No native Angular component yet |
| Web Component | `@dxbmark/icons/element` | Tested in jsdom and in the Angular build |
| React Native | `@dxbmark/icons/react-native` | Experimental. Not tested on a device. Not for production |
| HTML, PHP, Laravel, WordPress | `svg/*, sprite/*, tokens.css` | Generic SVG: file counts and contents tested. No JavaScript needed |
| UltimaPress | `svg/*, sprite/*` | Generic SVG files should work as in any HTML page. Not tested in UltimaPress |

Only adapters marked *Tested* are supported for production use.

## Two directions, one geometry

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/outline-vs-duotone-dark.png">
  <img alt="The same DXBMARK Core icons in Technology Outline and in Premium Duotone" src=".github/assets/outline-vs-duotone-light.png" width="100%">
</picture>

- **A. Technology Outline.** Clean 2 px line icons for applications, dashboards and admin interfaces. Inherits `currentColor`, so it follows your text colour.
- **B. Premium Duotone.** A navy structure with an orange accent for websites, presentations and marketing. Same geometry, so the two directions sit together without clashing. Of the 5,155 Duotone variants, 4,017 use two colours, 200 use an orange tint behind a navy line, and 938 are too simple to split and use a reviewed single-colour version.

Tabler filled icons are included as an extra technical variant.

## Colour roles

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/colour-roles-dark.png">
  <img alt="One duotone icon shown in brand colours, on dark, in monochrome and in custom colours" src=".github/assets/colour-roles-light.png" width="100%">
</picture>

Duotone icons give every path a role: **primary** for the structure, **secondary** for the accent. Roles come from what each part of the drawing means, never at random or by path order. The full coverage report lists the role class of every icon.

```jsx
// Brand (the default secondary is DXBMARK Orange)
<IconShieldLock variant="duotone" primaryColor="#0A1F46" />

// On a dark background
<IconShieldLock variant="duotone" primaryColor="#FFFFFF" />

// Monochrome
<IconShieldLock variant="duotone" primaryColor="#0A1F46" secondaryColor="#0A1F46" />

// Your own palette
<IconShieldLock variant="duotone" primaryColor="#2563EB" secondaryColor="#10B981" />
```

Inline SVG and sprites (`<use>`) read the same roles from CSS custom properties, so one stylesheet themes every icon on the page. An SVG loaded through `<img>` cannot see page CSS and keeps its built-in brand colours.

```css
@import '@dxbmark/icons/tokens.css';

.dark { --dx-primary: #FFFFFF; }
.campaign { --dx-primary: #0A1F46; --dx-secondary: #F97E1B; }
```

| Token | Value |
| --- | --- |
| `--dx-navy` | `#0A1F46` |
| `--dx-orange` | `#F97E1B` |
| `--dx-primary` | `var(--dx-navy)`, white in `.dark` or `[data-theme=dark]` |
| `--dx-secondary` | `var(--dx-orange)` |

## Sharp at every size

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/sizes-dark.png">
  <img alt="A duotone icon rendered at 16, 20, 24, 32, 48, 64, 96 and 192 pixels" src=".github/assets/sizes-light.png" width="100%">
</picture>

Use `absoluteStrokeWidth` when an icon is shown much larger or smaller than 24 px and you want its line weight to match the icons around it.

## DXBMARK Core

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/core-grid-dark.png">
  <img alt="The DXBMARK Core icons in six categories, shown in Premium Duotone" src=".github/assets/core-grid-light.png" width="100%">
</picture>

36 service icons for technology companies, grouped into six categories. Each has an outline and a duotone variant, plus filled where the upstream design provides one.

| Category | Components |
| --- | --- |
| Software Engineering | `IconDxSoftwareDevelopment`, `IconDxWebApplications`, `IconDxSaasPlatforms`, `IconDxMobileApplications`, `IconDxBusinessWebsites`, `IconDxContentManagement` |
| AI and Automation | `IconDxArtificialIntelligence`, `IconDxAiAgents`, `IconDxMcpIntegrations`, `IconDxApiDevelopment`, `IconDxBusinessAutomation`, `IconDxWorkflowManagement` |
| Cloud and Infrastructure | `IconDxCloudInfrastructure`, `IconDxWebHosting`, `IconDxManagedHosting`, `IconDxNetworking`, `IconDxContainers`, `IconDxDatabases` |
| Business Systems | `IconDxErp`, `IconDxCrm`, `IconDxCustomerPortals`, `IconDxDashboards`, `IconDxEcommerce`, `IconDxBusinessAnalytics` |
| Security and Operations | `IconDxCybersecurity`, `IconDxMonitoring`, `IconDxBackup`, `IconDxDisasterRecovery`, `IconDxDevOps`, `IconDxMaintenance` |
| Professional Services | `IconDxTechnicalConsulting`, `IconDxSystemArchitecture`, `IconDxSystemIntegration`, `IconDxTechnicalSupport`, `IconDxDocumentation`, `IconDxProjectManagement` |

The `IconDx` prefix keeps DXBMARK components apart from upstream Tabler names, now and in future Tabler releases.

## The complete Tabler catalogue

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/catalogue-dark.png">
  <img alt="A wall of Tabler outline icons included in the package" src=".github/assets/catalogue-light.png" width="100%">
</picture>

Every icon from Tabler Icons 3.56.0 is included: 5,543 outline and 1,373 filled, and every non-brand outline icon also has a Premium Duotone variant (two-colour, tint or single-colour). Component names match `@tabler/icons-react` (`IconName`, `IconNameFilled`), and the 67 names Tabler has renamed over time still work as aliases.

```jsx
import { IconRocket, IconHeartFilled } from '@dxbmark/icons';

<IconRocket variant="duotone" />
```

## Migrating from Lucide

`@dxbmark/icons/lucide-compat` exports Lucide component names (`Activity` and `ActivityIcon`), mapped to the closest icon in this package. Change the import path first, then move to native names at your own pace.

```diff
- import { Server, Cloud, ShieldCheck } from 'lucide-react';
+ import { Server, Cloud, ShieldCheck } from '@dxbmark/icons/lucide-compat';
```

The mapping covers 97 Lucide icons (194 names, each as `Name` and `NameIcon`): 76 exact matches, 16 with the same meaning, 4 close approximations and 1 DXBMARK replacement. Every mapped icon also takes `variant="duotone"`. See [docs/lucide-migration-guide.md](./docs/lucide-migration-guide.md) for the full list.

## Accessibility

- Without a name, icons render with `aria-hidden="true"` and are ignored by screen readers.
- Pass `title`, `aria-label` or `aria-labelledby` and the icon gets `role="img"` and an accessible name.
- Icons inside buttons should be named by the button, not the icon.

```jsx
<button aria-label="Open settings"><IconSettings /></button>
<IconDxBackup title="Daily backup enabled" />
```

## Bundle size

Measured with esbuild (minified, then gzip) in a clean React project, React kept external. One icon includes the shared renderer that adds duotone, `IconProvider` and the input checks described in [SECURITY.md](./SECURITY.md#rendering-untrusted-input). That is a fixed cost of about 1.5 KB gzip over Tabler, paid once per app. Each further icon costs about the same as in Tabler and Lucide:

| Scenario | @dxbmark/icons | @tabler/icons-react | lucide-react |
| --- | --- | --- | --- |
| 1 icon | 2,261 B | 754 B | 1,882 B |
| 10 icons | 3,163 B | 1,634 B | 2,752 B |
| 25 icons (dashboard) | 3,857 B | 2,354 B | 3,787 B |

Source: `bundle-results-1.0.0-rc.1.json`.

## Third-party brand icons

The Tabler catalogue includes 388 icons of third-party brands and products. The MIT licence covers the drawings, not the trademarks. Use them only to refer to the product or company they depict. They are excluded from Premium Duotone so their official appearance is not altered.

## Roadmap

- Browser, visual and accessibility tests in Chromium, Firefox and WebKit, run in GitHub Actions on every release tag.
- A native Angular component.
- React Native tested on iOS and Android devices.
- Documentation site at icons.dxbmark.com.

Items move out of this list only when they are released and tested.

## Contributing

Bug reports, icon requests, documentation, compatibility, accessibility, performance and security improvements are all welcome. Please read [CONTRIBUTING.md](./CONTRIBUTING.md) and our [Code of Conduct](./CODE_OF_CONDUCT.md) first. To report a security issue, follow [SECURITY.md](./SECURITY.md).

## Support

- **Questions and bugs:** [GitHub issues](https://github.com/DXBMARK/icons/issues). See [SUPPORT.md](./SUPPORT.md).
- **Technical support:** support@dxbmark.com
- **Security:** report privately through the repository's **Security** tab, or email support@dxbmark.com without sharing details publicly.
- **General company enquiries:** info@dxbmark.com

## Licence and credits

- **This package:** [MIT](./LICENSE), Copyright (c) 2026 DXBMARK LLC. Covers the code, the generated components and assets, the DXBMARK Core artwork and the Premium Duotone colour roles.
- **Tabler Icons artwork:** MIT, Copyright (c) 2020-2026 Paweł Kuna. Full notice in [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md). Thank you to the Tabler Icons team for an outstanding open-source set.
- **Not covered:** the DXBMARK name, company logo and corporate brand materials.
- **Fonts in README images and documentation:** Inter, SIL Open Font Licence 1.1.

<p align="center">
  <br>
  <a href="https://dxbmark.github.io/icons/">Documentation</a> ·
  <a href="https://www.npmjs.com/package/@dxbmark/icons">npm</a> ·
  <a href="https://github.com/DXBMARK/icons">GitHub</a> ·
  <a href="https://www.dxbmark.com">DXBMARK</a>
</p>
