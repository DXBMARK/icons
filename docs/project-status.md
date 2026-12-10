# DXBMARK Icons: package status register

Package build work packages, 10 December 2026, version 1.0.0-rc.1, tarball SHA-256 `842dc5fb4bb3326ef46eacfd0cf2a68d47ebe992d61e4a46a942e229fe3a947c`. Repository-side files (root README, SECURITY, CONTRIBUTING, Code of Conduct, templates, workflows, marketing, competitive analysis, SEO, corporate registers) belong to the repository thread, as set out in `OWNERSHIP.md`, and are tracked there.

Classifications: IMPLEMENTED AND VERIFIED, IMPLEMENTED (TESTING PENDING), PARTIALLY IMPLEMENTED, BLOCKED, NOT STARTED, NOT APPLICABLE.

## Requirements

| Brief section | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| 01 | Only support@dxbmark.com and info@dxbmark.com in package files, Explorer, Storybook, landing page | IMPLEMENTED AND VERIFIED | `package/package.json` (`bugs.email`, `author`), `package/README.md` Support, Explorer footer, Storybook Guides/Support, landing page footer. No other address in the workspace (`grep`) |
| 01 | Email delivery to those addresses | NOT STARTED | Not tested, so not claimed |
| 03 | Pinned browser-test dependencies in package.json and lockfile | IMPLEMENTED AND VERIFIED | `@playwright/test` 1.65.2, `@axe-core/playwright` 4.14.1, `scripts/serve.mjs` (no dependencies) |
| 03 | Playwright visual baselines and browser runs | IMPLEMENTED (TESTING PENDING) | `tests/playwright/site.spec.mjs` (75 tests across 5 projects). Browsers are blocked here. Procedure: `docs/browser-testing-procedure.md` |
| 03 | Renderer: `"1em"` with `absoluteStrokeWidth` | IMPLEMENTED AND VERIFIED | `tests/unit/render.test.mjs`, Nuxt and Astro build outputs |
| 03 | Renderer: numeric, CSS, zero, invalid, negative, large and fractional values, colours, accessibility | IMPLEMENTED AND VERIFIED | same file, 36 unit tests |
| 03 | SVG security: attribute names, event handlers, executable content, external references, trust boundaries | IMPLEMENTED AND VERIFIED | `sanitizeNodes`, `isSafeAttribute`, tests, `docs/architecture.md` (trust boundaries) |
| 03 | Release gate, Pages control, Actions SHA pinning | NOT APPLICABLE here | Repository thread (workflows). Commands provided: `npm run verify`, `test:browser`, `check:release`, `sbom`, `scan:secrets` |
| 04 | Quality audit with an independent review pass | IMPLEMENTED AND VERIFIED | Review pass found 10 defects (Solid and Svelte drew every shape as a path, test server path traversal and crash, stroke prop lost under IconProvider, labelled icons hidden in `toSvg`, Windows and space paths, malformed roles crash, dev warnings never shown in bundlers, unclear DxIcon error, duplicate attributes). All fixed with tests |
| 04 | Dead code, unused dependencies | IMPLEMENTED AND VERIFIED | 0.1 runtime and phase-2 scripts moved to private history, 6 unused dependencies removed |
| 05 | ESLint, Prettier, TypeScript, Vitest, publint, attw, npm audit, secret scan, SBOM, pack checks | IMPLEMENTED AND VERIFIED | `npm run verify` 25 of 25, `docs/evidence/verify-1.0.0-rc.1.log` |
| 05 | Browser, Playwright visual and axe in real browsers | IMPLEMENTED (TESTING PENDING) | see above |
| 05 | OSV-Scanner, Gitleaks, CodeQL, dependency review | NOT STARTED | Need GitHub or binaries not allowed here. Repository CI |
| 06 | Nuxt, Astro, Angular builds | IMPLEMENTED AND VERIFIED | `scripts/framework-builds.sh`, 3 of 3, `docs/evidence/framework-builds-1.0.0-rc.1.log` |
| 06 | Native Angular component | NOT STARTED | Planned. Angular works today through `toSvg` and `<dx-icon>` |
| 06 | React Native | PARTIALLY IMPLEMENTED | Experimental, stand-in tests only |
| 06 | Node 22 and 24, npm, pnpm, Yarn, Bun | IMPLEMENTED AND VERIFIED | `docs/framework-matrix.md`. Node 26 left to the CI matrix |
| 07 | One self-contained package, no Tabler or Lucide at runtime, tree-shaking | IMPLEMENTED AND VERIFIED | verify steps 17 to 19, bundle results, framework build outputs |
| 08 | Recalculated catalogue figures | IMPLEMENTED AND VERIFIED | Below, from `dist/metadata/icons.json` |
| 10 | Size, bundle (1, 10, 25, dashboard), build time, renderer speed | IMPLEMENTED AND VERIFIED | `docs/size-measurements.md` |
| 10 | Explorer load, search and memory in browsers, Lighthouse | IMPLEMENTED (TESTING PENDING) | Playwright performance test. Lighthouse not run |
| 13 | Landing page, Explorer, Storybook built as one site, both base paths | IMPLEMENTED AND VERIFIED | `npm run build:site`, links checked under `/icons/` and `/` |
| 13 | Explorer theme switch | PARTIALLY IMPLEMENTED | Light and dark icon backgrounds exist. A full page theme switch is not built |
| 13 | API reference page in the site | NOT STARTED | API is documented in `package/README.md` and `docs/architecture.md` |
| 15 | Sitemap, robots.txt, structured data on the site | NOT STARTED | Repository thread decides SEO content. The landing page has a title, description, canonical and Open Graph tags |
| 18 | Acceptance test of the exact tarball, SHA-256, reproducible build | IMPLEMENTED AND VERIFIED | verify step 9 (two builds, same SHA-256), `SHA256SUMS.txt` in the delivery |
| 20 | Version 1.0.0-rc.1 locally, private stays true | IMPLEMENTED AND VERIFIED | `package/package.json`, CHANGELOG |
| 17, 19 | Publish, stage, repository creation, DNS | NOT APPLICABLE here | Repository thread, and only with Tariq's approval |

## Catalogue figures (final build)

| Measure | Count |
| --- | --- |
| Tabler outline icons | 5,543 |
| Tabler filled icons | 1,373 |
| Icons with Duotone support | 5,155 |
| of which genuine two-colour designs | 4,017 |
| of which tint only (one colour plus a light fill) | 200 |
| of which single-colour fallbacks (not two-colour designs) | 938 |
| Brand marks excluded from Duotone | 388 |
| DXBMARK Core semantic icons (Tabler geometry, manual colour roles) | 36 |
| Lucide icons mapped | 97 (194 names) |
| React components | 7,019 |
| Framework-free data exports | 6,952 |

## Known limitations

- Browser tests and screenshot baselines are not run yet.
- One icon costs 2,261 B gzipped in React, above Lucide (1,882 B) and Tabler (754 B). From about 25 icons the cost is close to Lucide.
- React Native is experimental. Angular has no native component.
- The Explorer has no full page theme switch.

## Skills and tools used for this work package

| Skill or tool | What it contributed |
| --- | --- |
| `code-review` skill (independent pass, medium effort) on the renderer, adapters, test server and site generator | Found the 10 defects listed above |
| ESLint, Prettier 3.10, TypeScript 7.0 and 6.0 | Code quality and type checks, now part of `npm run verify` |
| Vitest | 36 unit tests |
| resvg and pixelmatch | 1,350-render SVG visual regression |
| publint, Are The Types Wrong | Package export and type checks |
| npm audit, `npm sbom` (CycloneDX), own secret scan | Security and supply chain |
| Astro, Nuxt, Angular, Next.js, Vue, Svelte, Solid, Preact | Real builds and renders against the tarball |
| esbuild | Bundle-size benchmarks against @tabler/icons-react and lucide-react |
| Playwright and @axe-core/playwright | Tests written and pinned. Not executable here |

Not available or not used here: Playwright browsers (blocked by the environment), Gitleaks and OSV-Scanner binaries (not installed, as downloading and running programs needs approval), CodeQL and dependency review (need GitHub), Lighthouse (needs a browser), Node 26 (not installed).
