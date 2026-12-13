# Changelog

## 1.0.1 (14 December 2026, patch)

Publication consistency release. The icon catalogue, component names, exports, geometry, types and public API are the same as in `1.0.0`, and the package still has no runtime dependencies.

- Package page on npm: the README inside the package shows the live npm version badge, which reads the registry, instead of the fixed "1.0.0 (not on npm)" badge that was written before the first publication. Documentation links point to the official site, https://icons.dxbmark.com/.
- Package metadata: `homepage` is https://icons.dxbmark.com/. `repository` and `bugs` are unchanged.
- Release process: this is the first version published from GitHub Actions through npm Trusted Publishing (OIDC), with a provenance statement. No long-lived npm token is used.
- Checks: new unit tests fail if a README carries a fixed version or a publication-status badge, if the homepage is not the official site, if the versions in the manifests, lockfile and provenance file disagree, or if the package gains a runtime dependency.

## 1.0.0 (12 December 2026, stable)

First stable release, tagged `v1.0.0` and published to npm under the `latest` dist-tag on 12 December 2026. The icon catalogue, component names and public API are the same as in `1.0.0-rc.2`. This file records changes, not publication status: the npm badge in the README reads the registry directly.

- Package: the `private` flag is removed and the version is `1.0.0`. Nothing else in the package changes since `1.0.0-rc.2`.
- Licence: the Icon Explorer states the final MIT wording, the same as LICENSE: DXBMARK library code, DXBMARK Core artwork and Premium Duotone colour roles are MIT, Copyright (c) 2026 DXBMARK LLC. Tabler icon geometry stays under its MIT licence, Copyright (c) 2020-2026 Paweł Kuna. The DXBMARK name, company logo and Brand Book are not covered.
- Release process: the release workflow checks that the tagged commit is on `main`, refuses malformed registry answers (arrays, empty or inconsistent `versions` and `dist-tags`, and any "not found" answer that is not exactly npm's) and invalid version strings by the SemVer 2.0.0 rules, and checks that LICENSE and the third-party notices inside the tarball are the approved texts by SHA-256, so a missing, truncated or changed file stops the release. Registry checks use only the official npm registry and stop on any unclear answer. Staging is attempted once, from the exact tested tarball, with SHA-256 and SHA-512 checked.
- Documentation: README badge, roadmap and known limitations state the stable version and the real test coverage. React Native stays experimental.

## 1.0.0-rc.2 (10 December 2026, release candidate, not published)

One release candidate from the two 1.0.0-rc.1 build lines: the repository line (commit 863bb21, tested in CI) and the package build line (Phase 5, commit e4fd051, tarball 842dc5fb).

- Fixed (from the Phase 5 independent review): Svelte and Solid drew every shape as a path, so circles, rectangles and lines were wrong; the `stroke` prop was lost under `IconProvider`; icons with a label were hidden from assistive technology in `toSvg`; malformed colour-role data could crash rendering; development warnings never showed in bundlers; unclear `DxIcon` error; duplicate attributes; build scripts failed on Windows paths and paths with spaces.
- Security: stricter colour rule, every `url()` value is refused, local references included. Caller-provided icon data is reduced to basic shapes.
- Build: two builds of the same commit give a byte-identical tarball. A reproducibility step, a secret scan, an SBOM and a type check of the renderer are part of `npm run verify` (25 steps).
- Documentation: README, images and site state the Duotone counts exactly: 4,017 two-colour, 200 tint and 938 single-colour variants (5,155 in all). The npm badge shows the release candidate until the package is on npm. The site ships the SIL Open Font License text beside the Inter font file.
- CI: lightweight checks for pull requests and main, full validation for release tags and by hand, one required check (CI result). Releases stage the tarball that full CI tested, without building again.
- Tooling: zero-dependency static test server instead of http-server, Prettier across the codebase, unused dependencies removed.
- No change to the icon catalogue, component names or the public API since 1.0.0-rc.1.

## 1.0.0-rc.1 (10 December 2026, release candidate, not published)

- Fixed: `absoluteStrokeWidth` with a CSS length such as `size="1em"` wrote `stroke-width="NaN"`. Relative sizes now keep the stroke constant with `vector-effect: non-scaling-stroke`. Size `0` no longer writes `Infinity`.
- Fixed: negative, `NaN`, `Infinity` or unknown-unit sizes and stroke widths now fall back to the defaults (24 and 2) with a development warning, so the SVG is always well formed.
- Security: `toSvg()` no longer writes event-handler, link or `style` attributes passed in `attributes`. Colours that would load an external resource or run code are ignored. Icon data built outside the package is reduced to basic shapes. See SECURITY.md, "Rendering untrusted input".
- Removed an unused legacy React runtime file from the source tree. The shipped runtime is unchanged.
- Package metadata: support contact support@dxbmark.com, company contact info@dxbmark.com.
- Release process: every CI check, including browser, accessibility, secret and vulnerability scans, must pass on the tagged commit, and the exact tested tarball is staged on npm. Documentation deployment is manual only.

## 0.2.0-dev.0 (10 December 2026, not published)

- Final design decision applied: only A. Technology Outline and B. Premium Duotone are approved. Every other design direction is removed from the package, API, types, metadata and Explorer.
- Premium Duotone extended from the 36 Core icons to 5,155 Tabler icons through a colour-role engine with manual overrides. Brand marks are excluded. Coverage is listed per icon in the metadata.
- New architecture: framework-free icon data (`/data`) and core renderer (`/svg-string`), with React components and native adapters for Vue, Svelte 5, Solid, Preact, Web Components, Astro and React Native (experimental).
- `IconProvider` for subtree defaults (client components). Icons stay React Server Component safe.
- Duotone SVG files and sprite with CSS custom properties.
- Removed the `./duotone` entry from 0.1.0-dev.0: use `variant="duotone"` on any component.
- Core: manual colour roles for all 36 icons, reviewed at 16 to 192 px on light and dark.

## 0.1.0-dev.0 (10 December 2026, not published)

- First self-contained prototype: full Tabler 3.56.0 catalogue, 36 DXBMARK Core icons, Lucide compatibility.
