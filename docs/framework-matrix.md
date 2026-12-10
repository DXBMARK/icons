# Framework compatibility matrix

Tested on 10 December 2026 with the real tarball `dxbmark-icons-1.0.0-rc.1.tgz`, installed in clean projects. "Native" means a component written for that framework. "Generic" means the framework-independent files or the Web Component.

| Framework | Entry | Kind | Status | Evidence |
| --- | --- | --- | --- | --- |
| React 19.3 | `@dxbmark/icons`, `/icons/<Name>`, `/dx/<Name>` | Native, one component per icon | Tested: SSR, all props, all 7,019 components in every variant, refs, types, path imports | `tests/acceptance/react-ssr.mjs`, `tests/unit` (59 tests) |
| Next.js 16.5.1 (App Router) | `@dxbmark/icons` | Native (React) | Tested: production build, static prerender, Server and Client Components, `IconProvider` with `size="1em"` | `tests/frameworks/builds.sh` |
| TypeScript 7.0.2 | all entries | Types | Tested: strict, Bundler and NodeNext; unsupported variants are type errors | `tests/acceptance/types.tsx` |
| Vue 3.5 | `@dxbmark/icons/vue` | Native `DxIcon` | Tested: SSR render, same paths as core | `frameworks.mjs` |
| Nuxt 4.7.1 | `@dxbmark/icons/vue` (also `/nuxt`) | Native via Vue | Tested: static generation (`nuxi generate`), duotone colours in output | `tests/frameworks/builds.sh` |
| Svelte 5.60 | `@dxbmark/icons/svelte` | Native `.svelte` component | Tested: server and client compile, SSR render | `frameworks.mjs` |
| SolidJS 1.9 | `@dxbmark/icons/solid` | Native JSX source + precompiled DOM build | Tested: SSR compile with babel-preset-solid, render | `frameworks.mjs` |
| Preact 11.3 | `@dxbmark/icons/preact` | Native `DxIcon` | Tested: render-to-string, aria-label | `frameworks.mjs` |
| Web Components | `@dxbmark/icons/element` | Native `<dx-icon>` | Tested in jsdom: register, render, attribute updates | `frameworks.mjs` |
| Angular 22.3 | `@dxbmark/icons/element` | Generic (Web Component with `CUSTOM_ELEMENTS_SCHEMA`) | Tested: production build (`ng build`), only registered icons in the bundle. A native Angular component is not implemented | `tests/frameworks/builds.sh` |
| Astro 7.4.14 | `@dxbmark/icons/astro` | Native `.astro` component over `toSvg` | Tested: production build, static HTML with no client script, relative size with non-scaling stroke | `tests/frameworks/builds.sh` |
| React Native | `@dxbmark/icons/react-native` | Native over react-native-svg | Experimental: tested with a stand-in for react-native-svg only, not on a device. Not production-ready | `frameworks.mjs` |
| HTML, PHP, WordPress, Laravel | `svg/*`, `sprite/*`, `iconify/*`, `tokens.css` | Generic files | Tested: counts and contents; no JavaScript or React needed | `none.mjs` |
| UltimaPress | `svg/*`, `sprite/*` | Generic files | Not tested in UltimaPress. Plain SVG files work in any HTML page | |
| Figma, Illustrator, design tools | `svg/*` | Generic files | Plain SVG on a 24 grid | |

Adapters are written for this package. They follow the public API naming of the official Tabler framework packages (MIT); no adapter source is copied from Tabler.
