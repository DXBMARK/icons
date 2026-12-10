# Architecture: @dxbmark/icons 1.0.0-rc.1

One package, `npm install @dxbmark/icons`, self-contained. See ADR-0001 (single package, approved) and ADR-0002 (data layer and adapters).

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

`resolve(icon, props, clean)` picks the variant (falls back to the default and warns once in development when unsupported), parses size and stroke width, builds duotone nodes from outline geometry and roles, resolves the `primary` and `secondary` colour tokens, and sets accessibility attributes.

## Option handling

| Option | Accepted | Otherwise |
| --- | --- | --- |
| `size` | a number 0 or more, a numeric string, or a CSS length (`px`, `em`, `rem`, `%`, `vw`, `vh`, `ch` and similar) | 24 |
| `strokeWidth` / `stroke` | a number 0 or more, or a numeric string | 2 |
| `absoluteStrokeWidth` | with a pixel size the stroke is scaled by 24 / size; with any other CSS length each shape gets `vector-effect="non-scaling-stroke"` | |
| `color`, `primaryColor`, `secondaryColor` | any CSS colour or `var(...)`, up to 200 characters | the default colour |

The output never contains `NaN`, `Infinity` or an unescaped value. Stroke widths are rounded to six significant digits.

## Input safety and trust boundaries

| Input | Trust | Handling |
| --- | --- | --- |
| Icon data shipped in the package | Trusted | Checked at build time (path elements only, safe attributes). The generated React components render it without a second check, which keeps the per-icon cost low |
| Icon data passed in by a caller (`DxIcon`, `createIcon`, `toSvg`, every non-React adapter) | Untrusted | `sanitizeNodes` keeps only `path`, `circle`, `ellipse`, `line`, `polyline`, `polygon` and `rect`, and drops attributes that are event handlers (`on*`), links (`href`, `xlink:href`, `src`), `style`, animation timing names, names that are not plain SVG names, and values with `url(`, `javascript:`, `vbscript:`, `data:`, `expression(` or angle brackets |
| Option values (size, colours, class, title) | Untrusted | Parsed or rejected as in the table above. Class names lose quotes and angle brackets. Titles are escaped |
| Extra attributes in `toSvg(icon, { attributes })` | Untrusted | Same rules as icon data. Names the renderer sets itself (`width`, `viewBox`, `class` and so on, in any letter case) cannot be overridden, so there are no duplicate attributes |
| `toSvg` output | Safe to insert as HTML | Every value is escaped (`&`, `<`, `>`, `"`, `'`) |

Escaping alone is not relied on: unsafe elements and attributes are removed before escaping. Removed input is dropped silently in production and reported once per kind in development (`process.env.NODE_ENV !== 'production'`). Props passed straight to a framework component (for example `onClick` on a React icon) are the developer's own code and are passed through by the framework as usual.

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
