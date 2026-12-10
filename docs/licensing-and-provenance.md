# Licensing, provenance and asset redistribution policy

Status: MIT was approved for library code, generated assets, DXBMARK Core artwork and Duotone colour roles in Tariq's repository brief (10 December 2026, recorded in the repository thread). The company logo, Brand Book and corporate materials are excluded. The final licence text below is still for review. Nothing is published.

## 1. Licences

| Material | Licence | Holder | Notes |
| --- | --- | --- | --- |
| Library code (renderer, adapters, build scripts, types) | MIT (approved 10 December 2026) | DXBMARK LLC | `LICENSE` and `package/LICENSE` carry the final text |
| Icon geometry (all 6,916 upstream drawings) | MIT | Pawel Kuna (Tabler Icons), 2020-2026 | Notice kept in `THIRD_PARTY_NOTICES.md` and every generated JS header |
| Premium Duotone (5,155) | MIT, as a derivative of Tabler geometry | Tabler geometry; DXBMARK colour roles | Geometry unchanged. DXBMARK claims no exclusive ownership of Tabler-derived drawings |
| DXBMARK Core (36) | MIT, as a derivative of Tabler geometry | As above | Names and colour roles are DXBMARK's; the drawings are Tabler's |
| Brand icons (388) | MIT for the drawings | Trademarks belong to their owners | Not recoloured. Use only to refer to the brand. MIT does not grant trademark rights |
| DXBMARK name, logo, colours | Not licensed | DXBMARK LLC | Not included in the package. Colour values appear only as tokens |

## 2. Proposed final licence wording

Standard MIT text with `Copyright (c) 2026 DXBMARK LLC`, followed by:

> Icon geometry in this package comes from Tabler Icons and is licensed under the MIT License, Copyright (c) 2020-2026 Pawel Kuna. See THIRD_PARTY_NOTICES.md. DXBMARK does not claim exclusive ownership of Tabler-derived drawings. Brand icons depict trademarks of their respective owners; no trademark rights are granted.

## 3. Asset redistribution policy

| Asset | Public redistribution | Where |
| --- | --- | --- |
| Tabler outline, filled, duotone SVG, sprites, Iconify JSON | Approved by licence (MIT) | npm package |
| DXBMARK Core (36), outline and duotone | Approved: yes, under MIT | npm package |
| Generated assets and Duotone colour roles, brand tokens (hex values, stroke, sizes) | Approved: yes, under MIT | npm package |
| DXBMARK logo files, Brand Book, Drive "DXBMark Brand Identity" | No | Never in the package or repository |
| Original 2025 designer icon files (Drive Icons folder, Illustrator) | No | Excluded; not used as a source |
| Rejected design samples | No | Kept only in private project history, outside the repository |
| Review sheets and test baselines | Repository only, not npm | `review/`, `tests/visual/baseline` |

The build and `scripts/verify.sh` check that the tarball contains no PSD, AI, `.env`, archive, review or rejected design files.

## 4. Provenance record

`package/PROVENANCE.json` records the upstream tarball URL and integrity hash, SHA-256 of the three Tabler source files and of `roles.generated.json`, and counts per provenance class. `dist/metadata/icons.json` records, per icon, its source, category, trademark flag and duotone class and roles.
