# Dependency and security audit

Date: 10 December 2026. Tool: `npm audit` (npm registry advisory database).

## Results

| Project | Dependencies | Vulnerabilities |
| --- | --- | --- |
| Build workspace | 487 (38 prod, 411 dev) | 0 (info 0, low 0, moderate 0, high 0, critical 0) |
| Storybook workspace (Storybook 11.0.3, Vite 8.4.2) | | 0 |
| Clean React consumer (tarball + React 19.3.1) | | 0 |
| Framework consumer (Vue, Svelte, Preact, Solid, jsdom) | | 0 |
| Next.js 16.5.1 consumer | | 0 |

The published package itself has **zero runtime dependencies**.

## SVGO advisory (from 0.1.0-dev.0), rechecked

SVGO 4.1.0 pulled `css-select` 6.0.0 and `css-what` with a moderate advisory. It is not dismissed: npm `overrides` pin `css-what` 8.1.0 and `css-select` 7.0.0. `npm ls` confirms both overrides are applied to SVGO and to `@iconify/tools`, the audit is clean, and SVGO still processes all icons correctly (Iconify export of 5,543 + 1,373 icons runs SVGO on every icon). SVGO is a build-time tool and is not shipped.

## Supply chain controls

- Every dependency is pinned to an exact version (`--save-exact`), and `package-lock.json` holds registry integrity hashes.
- All installs use `--ignore-scripts`, so no package install script runs.
- Upstream Tabler is verified by version, licence text and integrity on every build; SHA-256 of its source files is in `PROVENANCE.json`.
- The build allows only `<path>` nodes with `d`, `fill`, `opacity`, `stroke`, `fill-opacity`, and rejects `javascript:`, `url(`, `<` and `>` in any value. Unit tests confirm no component output contains scripts, `href`, `url(` or event handlers, in every variant.
- The renderer escapes titles and attributes in SVG strings (tested with `<x>&`).
- Tarball check: no PSD, AI, `.env`, archive, review, task notes or rejected design files.
- Publishing is prepared for npm Trusted Publishing with provenance (OIDC). No npm token exists or is requested.

## Not covered here

- Aikido or another SAST scanner was not run in this environment. It can run on the repository once it exists.
- Browser-based tests (see `browser-testing-procedure.md`).
