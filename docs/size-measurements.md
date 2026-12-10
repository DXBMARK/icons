# Package and bundle size

Measured 10 December 2026 against the tested tarball `dxbmark-icons-1.0.0-rc.1.tgz`, installed in a clean project next to `@tabler/icons-react` 3.56.0, `lucide-react` 1.89.0 and React 19.3.1.

## Package

| Measure | 1.0.0-rc.1 |
| --- | --- |
| Tarball (gzipped) | 3.25 MB (3,252,912 bytes) |
| Installed (unpacked) | 25.1 MB |
| Files | 26,100 |

For comparison, registry unpacked sizes on 10 December 2026: @tabler/icons-react 19.9 MB, @tabler/icons 12.6 MB, lucide-react 37.1 MB, @phosphor-icons/react 33.0 MB, @heroicons/react 3.7 MB. The DXBMARK package holds React components, framework-free data, adapters, three SVG sets (outline, duotone, filled), sprites, Iconify JSON and metadata.

## Runtime bundle (what an app ships)

esbuild 0.28.2, minified, gzip. React kept external, as in a real app. Bytes.

| Package | Scenario | Minified | Gzipped |
| --- | --- | --- | --- |
| @dxbmark/icons | single | 5,412 | 2,557 |
| @dxbmark/icons | ten | 7,898 | 3,472 |
| @dxbmark/icons | dashboard | 10,691 | 4,169 |
| @dxbmark/icons | all | 2,654,158 | 539,052 |
| @tabler/icons-react | single | 1,545 | 754 |
| @tabler/icons-react | ten | 4,525 | 1,634 |
| @tabler/icons-react | dashboard | 8,243 | 2,354 |
| @tabler/icons-react | all | 3,489,202 | 643,516 |
| lucide-react | single | 3,871 | 1,882 |
| lucide-react | ten | 6,051 | 2,752 |
| lucide-react | dashboard | 9,361 | 3,787 |
| lucide-react | all | 909,602 | 223,548 |
| @dxbmark/icons/data (no React) | single | 5,039 | 2,419 |

Scenarios: one icon, ten icons, a 25-icon dashboard, and `import *` (worst case). The last row is one icon rendered to an SVG string without React.

## Reading the numbers

- The shared renderer is a fixed cost of about 1.8 KB gzip over Tabler. It carries duotone, `IconProvider` and, since 1.0.0-rc.1, the input checks in ADR-0003 (about 1 KB of that). After the first icon, each extra icon costs about the same as in Tabler and Lucide.
- Earlier measurements (913 B for 0.1.0-dev.0, 1,530 B for 0.2.0-dev.0) are superseded by this table.
- Named imports never pull in the catalogue. `import *` costs 539,052 B gzipped, against 643,516 B for @tabler/icons-react.

Raw data: `tests/acceptance/bundle-results-1.0.0-rc.1.json`. Reproduce with `node tests/acceptance/bundle-size.mjs` in a project that has the three packages installed.
