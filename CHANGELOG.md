# Changelog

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
