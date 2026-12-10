# ADR-0001: One self-contained package, generated from a pinned Tabler release

Status: Proposed, 10 December 2026. Decision owner: Tariq Said.

## Context
DXBMARK needs one install command, `npm install @dxbmark/icons`, that gives the full Tabler catalogue, the DXBMARK collections and a Lucide compatibility layer. The first proposal re-exported `@tabler/icons-react`, which would have made Tabler a runtime dependency.

## Decision
1. Tabler Icons is a pinned development dependency (`@tabler/icons@3.56.0`, exact version, lockfile integrity recorded). It is read only at build time.
2. A Node build script generates every distributable file inside `@dxbmark/icons`: one ES module per icon, SVG files, sprites, metadata, Iconify JSON, tokens and TypeScript declarations.
3. The package has no runtime dependencies. React is an optional peer dependency used only by the React entry points.
4. DXBMARK icons use the `IconDx` prefix, so no future Tabler name can collide with them. The build fails on any name collision.
5. Renamed Tabler icons keep their old names as deprecated aliases (67 in 3.56.0).
6. Lucide compatibility is a generated module of re-exports. `lucide-react` is never installed.
7. ESM only. CommonJS is added only if a real consumer needs it.

## Consequences
- Upgrading Tabler is a deliberate change: bump the pin, run the sync workflow, review the diff, approve.
- The package is larger on disk (13,972 files, 2.43 MB packed, 15.3 MB unpacked) than a thin wrapper, but applications only bundle what they import (913 bytes gzipped for one icon).
- DXBMARK owns the component runtime, so props, accessibility and variants are consistent across Tabler and DXBMARK icons.
