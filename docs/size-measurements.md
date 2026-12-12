# Package size and performance

Measured 10 December 2026 on `dxbmark-icons-1.0.0-rc.1.tgz` (SHA-256 `842dc5fb4bb3326ef46eacfd0cf2a68d47ebe992d61e4a46a942e229fe3a947c`). Raw data: `tests/acceptance/bundle-results-1.0.0-rc.1.json`.

## Package

| Measure | 1.0.0-rc.1 |
| --- | --- |
| Tarball (gzipped) | 3,246,527 B (3.2 MB) |
| Unpacked | 25,160,402 B (25.2 MB) |
| Installed in a clean project | 1 package, 25.2 MB (no dependencies) |
| Files | 26,099 |
| Build time (`scripts/build.mjs`, all outputs) | 8.1 s on this environment |
| Explorer catalogue | 2,275,045 B, 523,193 B gzipped |

For comparison, registry unpacked sizes: @tabler/icons-react 19.9 MB, lucide-react 37.1 MB. The DXBMARK package holds React components, framework-free data, eight adapters, three SVG sets, four sprites, Iconify JSON and metadata.

## Runtime bundle (what an app ships)

esbuild 0.28.2, bundled, minified, ESM, `NODE_ENV=production`, React kept external as in a real app. gzip is Node's zlib at its default level. Same scenario files for every library, with names mapped to the nearest equivalent icon. Bytes.

| Scenario | @dxbmark/icons 1.0.0-rc.1 | @tabler/icons-react 3.56.0 | lucide-react 1.89.0 |
| --- | --- | --- | --- |
| 1 icon | 4,701 min / **2,261 gz** | 1,545 / **754** | 3,871 / **1,882** |
| 10 icons | 7,185 / **3,163** | 4,525 / **1,634** | 6,051 / **2,752** |
| 25 icons | 9,976 / **3,857** | 8,243 / **2,354** | 9,361 / **3,787** |
| Dashboard (30 icons rendered with props) | 11,520 / **4,397** | 10,099 / **2,884** | 10,719 / **4,271** |
| `import *` (worst case) | 2,654,700 / **539,322** | 3,489,202 / **643,516** | 909,602 / **223,548** |

One icon as an SVG string without React (`@dxbmark/icons/data` and `toSvg`): 5,568 min, 2,619 gz.

## Reading the numbers

- DXBMARK costs a fixed amount once per app: the shared renderer with duotone, provider defaults, size and stroke parsing, and colour checks. That is why one icon costs 2,261 B against Lucide's 1,882 B and Tabler's 754 B. Each extra icon then costs about as much as in the other libraries: at 25 icons DXBMARK is 70 B above Lucide, at 30 icons with props 126 B above Lucide and about 1.5 KB above Tabler.
- rc.1 is larger than 0.2.0 (1,530 B for one icon). The difference is the correctness and safety work requested in the review (no `NaN` with CSS sizes, input validation). The first rc.1 build measured 2,711 B. Moving the untrusted-data filter out of the path used by the package's own components brought it to 2,261 B.
- Tree-shaking works: a named import never pulls in the catalogue. Angular, Nuxt and Astro builds contain only the icons they import (checked in `scripts/framework-builds.sh` outputs).
- The worst case (`import *`) is smaller than @tabler/icons-react and larger than lucide-react, which has about 1,700 icons against 7,019 components here.

## Renderer speed

`toSvg` over all 6,952 data exports, five passes (34,760 renders): 402 ms, about 86,000 icons per second, 68 MB heap for the whole catalogue in Node 22. Browser figures (Explorer ready time, search time, heap) are recorded by the Playwright performance test when it runs.
