# ADR-0002: Framework-free icon data, one renderer, native adapters

Date: 10 December 2026. Status: accepted for 0.2.0-dev.0 (builds on ADR-0001, approved by Tariq Said on 10 December 2026).

## Context

The final design decision requires duotone across the whole catalogue, native adapters for eight frameworks inside the same package, and framework-independent assets. Generating a component file per icon per framework would multiply the package (about 7,000 files per framework).

## Decision

1. Each icon is one small data module (`dist/esm/data/iconName.js`): outline paths, filled paths where they exist, and duotone colour roles (accent and tint path indices).
2. One dependency-free renderer (`dist/esm/core/render.js`) turns data plus props into SVG attributes and nodes, and into SVG strings (`toSvg`). Duotone is computed from the outline geometry and the roles, so no geometry is duplicated.
3. React keeps one named component per icon (tree-shakable, `IconHome`), each a two-line wrapper over its data module.
4. Other frameworks get one generic `DxIcon` component that takes `icon={iconHome}`. Tree-shaking works through the named data imports.
5. Framework packages are optional peer dependencies. Nothing from Tabler or Lucide is imported at runtime.
6. Only the approved variants (outline, duotone, filled) exist. The build fails if rejected design material reaches the package.

## Consequences

- One icon costs about 1.5 KB gzipped in React (renderer and duotone engine included) and 1.3 KB without React.
- Every adapter renders identical paths; the acceptance tests compare each adapter's output with the core renderer.
- `IconProvider` uses React context, which React Server Components do not have. Icons detect this and stay server-safe; the provider is client-only.
