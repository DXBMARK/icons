# Architecture: @dxbmark/icons 1.0.0-rc.1

One package, `npm install @dxbmark/icons`, self-contained. See ADR-0001 (single package, approved), ADR-0002 (data layer and adapters), ADR-0003 (renderer input checks) and ADR-0004 (release gate).

## Source to package

| Stage | Input | Output |
| --- | --- | --- |
| Upstream | `@tabler/icons` 3.56.0, pinned, integrity-checked, build-time only | Outline and filled path data, metadata |
| Colour roles | `scripts/roles.mjs` + `sources/duotone/overrides.mjs` | `sources/duotone/roles.generated.json` (deterministic, committed) |
| DXBMARK sources | `sources/dxbmark/core.mjs` (36 Core icons with manual roles), `sources/compat/lucide-map.mjs` | |
| Build | `scripts/build.mjs`, `scripts/iconify-export.mjs` | `package/dist` |
| Verify | `scripts/verify.sh` | Clean-consumer tests against the real tarball |

The build stops on: a different Tabler version, a changed licence, any SVG tag other than `path`, unexpected attributes or unsafe values, a missing role, any name collision (React components, data exports and Lucide names are each registered), and any reference to rejected design material.

## Package layout

| Entry | File | Needs |
| --- | --- | --- |
| `.` and `./react` | `dist/esm/index.js` | react (peer) |
| `./outline`, `./filled`, `./core` | subsets of the React components | react |
| `./lucide-compat` | Lucide names mapped to DXBMARK components | react |
| `./data` | `dist/esm/data.js`, one module per icon | nothing |
| `./svg-string` | `dist/esm/core/render.js` (`toSvg`, `resolve`) | nothing |
| `./vue` (and `./nuxt`), `./svelte`, `./solid`, `./preact`, `./react-native`, `./element`, `./astro` | native adapters | their framework (optional peer) |
| `./metadata`, `./metadata.json`, `./tokens`, `./tokens.css` | opt-in data | nothing |
| `./svg/*`, `./sprite/*`, `./iconify/*` | static assets | nothing |

## Runtime

```
data module  ──►  core/render.js  ──►  React component (IconHome)
(o, fl, r)        resolve / toSvg  ├─►  Vue / Svelte / Solid / Preact DxIcon
                                   ├─►  <dx-icon> Web Component
                                   └─►  SVG string (Astro, server templates)
```

`resolve(icon, props)` picks the variant (falls back to the default and warns once in development when unsupported), builds duotone nodes from outline geometry and roles, resolves the `primary` and `secondary` colour tokens, and sets accessibility attributes.

## Variants

| Icon kind | Variants |
| --- | --- |
| Tabler outline, non-brand (5,155) | outline, duotone |
| Tabler brand (388) | outline |
| Tabler filled (1,373) | filled (separate `…Filled` components) |
| DXBMARK Core (36) | outline, duotone, plus filled where Tabler has it (15) |

## Naming

- Upstream: Tabler names unchanged (`IconServerCog`, `IconHomeFilled`).
- DXBMARK Core: `IconDx` prefix (approved 10 December 2026).
- Data exports: `icon` + the component name without `Icon` (`iconServerCog`, `iconDxManagedHosting`).
- Deprecated Tabler names: kept as aliases with `@deprecated` types.
- Lucide names: only in `./lucide-compat`, each as `Name` and `NameIcon`.

## Trust boundary

Icon data in `package/dist` is generated at build time from pinned sources and is trusted. Everything a caller passes to a component or to `toSvg()` crosses the trust boundary in `src/core/render.js`, which normalises sizes and stroke widths, rejects unsafe colours and attribute names, and reduces foreign icon data to basic shapes. See [SECURITY.md](../SECURITY.md#rendering-untrusted-input) and ADR-0003.

## Entry points by path

`@dxbmark/icons/icons/<Component>` and `@dxbmark/icons/dx/<Component>` expose single icon modules as default exports, for tools that are slow to load the full index. They share one general type (`dist/types/single.d.ts`).
