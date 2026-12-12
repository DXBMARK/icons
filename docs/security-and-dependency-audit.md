# Security, supply-chain and dependency audit

Date: 10 December 2026. Package: `@dxbmark/icons` 1.0.0-rc.1.

## Results

| Check | Tool | Result |
| --- | --- | --- |
| Runtime dependencies of the package | `package.json`, verify step | **0** |
| Build workspace advisories | `npm audit` (GitHub Advisory Database) | 0 of 432 packages (info, low, moderate, high and critical all 0) |
| Storybook workspace | `npm audit` | 0 of 150 packages |
| Angular 22.3 consumer | `npm audit` | 0 |
| Astro 7.4.14 consumer | `npm audit` | 4 moderate, all inside Astro's own SVGO chain (`css-what`). Not in this package |
| Nuxt 4.7.1 consumer | `npm audit` | 9 moderate, 1 high (`tar` through `nitropack`), all inside Nuxt's toolchain. Not in this package |
| Secret scan of every tracked file | `scripts/secret-scan.mjs` (private keys, AWS, GitHub, npm, Slack, Stripe and Google keys, generic secret assignments, private network addresses, the internal admin host) | 0 findings |
| Rejected design names, repository fields | `scripts/check-release-readiness.mjs` | No open items |
| Software Bill of Materials | `scripts/sbom.mjs` (CycloneDX 1.5) | `docs/reports/sbom-package.cdx.json` (package, Tabler artwork listed as embedded), `docs/reports/sbom-toolchain.cdx.json` (432 build and test packages, from `npm sbom`) |
| SVG output safety | `tests/unit/render.test.mjs` | Unsafe elements, event handlers, links, styles, `url()`, `javascript:` and `data:` removed from caller data, colours and extra attributes. Shipped icons unchanged |
| Tarball contents | verify step | No PSD, AI, `.env`, archive, review, task notes, credentials or rejected design files |

The Astro and Nuxt findings belong to those frameworks' build tools in the test projects. They do not reach `@dxbmark/icons` or apps that use it, because the package has no dependencies. They are listed so nobody reads the zero above as covering a whole application.

## SVGO advisory in the build workspace

SVGO 4.1.0 pulls `css-select` and `css-what` with a moderate advisory. npm `overrides` pin `css-what` 8.1.0 and `css-select` 7.0.0, `npm ls` confirms both are applied, and the audit is clean. SVGO is a build-time tool and is not shipped.

## Supply-chain controls in the workspace

- Every dependency is pinned to an exact version and `package-lock.json` holds registry integrity hashes. All installs use `--ignore-scripts`.
- Six unused dependencies were removed in rc.1 (`@iconify-json/tabler`, `@iconify/utils`, `sharp`, `svgo` as a direct dependency, `@svgr/core`) together with the unused 0.1 React runtime. Build tools moved to `devDependencies`, as the workspace is never installed by users.
- Upstream Tabler is verified by version, licence text and integrity on every build. SHA-256 of its source files is in `PROVENANCE.json`.
- The browser test server is `scripts/serve.mjs` with no dependencies: it binds to 127.0.0.1, rejects paths outside the served folder and survives malformed URLs (fixed after the independent review).
- Publishing is prepared for npm Trusted Publishing and staged publishing. No npm token exists or is requested.

## For the repository CI (owned by the repository thread)

These need GitHub and are not run here: CodeQL, dependency review, Gitleaks over the full history of the new repository, OSV-Scanner, and GitHub Actions pinned to reviewed commit SHAs. The workspace commands they call are `npm run verify`, `npm run test:browser`, `npm run check:release`, `npm run sbom` and `npm run scan:secrets`.

## Not covered

- Browser-based tests, including axe with colour contrast in real browsers: run in GitHub Actions on the release candidate code (run 48910554709, 12 December 2026). Not yet run on the stable 1.0.0 code; they run on the `v1.0.0` tag before staging.
- Aikido or another SAST service: not used, as the brief rules out paid services. CodeQL in the free plan covers static analysis once the repository exists.
