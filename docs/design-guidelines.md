# DXBMARK Icons: Design Guidelines

Version 0.2 (10 December 2026). Approved directions only: **A. Technology Outline** and **B. Premium Duotone**. Upstream Tabler Filled icons are a supported technical variant, not a DXBMARK design direction. No other design direction is part of this system.

## 1. Brand colours

| Token | Value | Use |
| --- | --- | --- |
| DXBMARK Navy | `#0A1F46` | Primary: icon structure on light backgrounds |
| DXBMARK Orange | `#F97E1B` | Secondary: the part that carries the meaning, and the 16% tint |
| White | `#FFFFFF` | Primary on navy or dark backgrounds |
| Tint opacity | `0.16` | Duotone fill behind a closed shape |

CSS tokens: `--dx-primary` and `--dx-secondary` (`tokens.css` switches the primary to white under `[data-theme=dark]` or `.dark`).

## 2. A. Technology Outline

For product interfaces, SaaS, dashboards and dense layouts.

- Unmodified Tabler geometry on a 24 x 24 grid, 2-unit stroke, round caps and joins.
- One colour, `currentColor` by default so icons follow text colour.
- Use `absoluteStrokeWidth` when an icon is scaled above 32 px in a UI and must keep a 2 px line.
- Sizes: 16 and 20 for dense tables and inputs, 24 for standard UI, 32 to 48 for empty states and feature lists.

## 3. B. Premium Duotone

For the website, marketing, brand pages, presentations and feature highlights.

Duotone never redraws a Tabler icon. It applies colour roles to the existing paths:

| Role | Colour | Rule |
| --- | --- | --- |
| Primary | Navy (or white on dark) | Structure: the object itself |
| Secondary | Orange | The part that carries the meaning: the action, status, content or change |
| Tint | Orange at 16% | Fill behind the main closed shape, never behind the accent |

### How the accent is chosen

The role engine (`scripts/roles.mjs`) assigns each icon one class, in this order. Orange is never assigned at random or to alternate paths.

| Class | Accent | Example |
| --- | --- | --- |
| Modifier | The small glyph Tabler adds to a base icon (plus, x, check, cog, arrow, dollar) | `file-plus`, `bell-x`, `database-export` |
| Off slash | The diagonal "off" slash | `wifi-off`, `bell-off` |
| Content | What sits inside a closed container | `app-window` dots, `device-desktop-analytics` bars |
| Marker | A small closed marker on an open stroke | `arrow-down-circle`, `git-merge` target |
| Dot | A status or indicator dot | `alert-circle` dot |
| Detail | A clearly secondary stroke, only in categories where splitting does not change the reading | `adjustments` knobs, `arrow-bar-down` arrow |
| Manual | Chosen by hand in review | `home` door, `code` slash, `chart-bar` result bar, `user` head |
| Tint | Single closed shape: tint only | `star`, `heart`, `badge` |
| Single colour | No meaningful split: rendered in primary only | `x`, `plus`, `arrow-down`, letters and numerals |

Letters, numerals, text, maths, zodiac, gender, logic, currency and plain arrow glyphs are never split by the detail rule, because splitting a glyph changes how it reads.

### Brand marks

The 388 Tabler brand icons depict third-party trademarks. They are not recoloured and have no duotone variant. Use them only to refer to the named company or product, in outline or filled form.

### Duotone usage

- Default pairing: navy primary, orange secondary, on white.
- On navy or dark backgrounds: white primary, orange secondary. The 16% tint is intentionally quiet on dark.
- Monochrome: set `primaryColor` and `secondaryColor` to the same value. Every duotone icon must still read in one colour, which is why accents are whole paths and never rely on colour alone.
- Do not invert roles (orange structure with navy accent) except for the Core icons where the review chose it (Containers).

## 4. DXBMARK Core collection

36 icons for DXBMARK services, named `IconDx…` (for example `IconDxManagedHosting`). Geometry is Tabler; colour roles were set by hand in the 10 December 2026 design pass and reviewed at 16, 20, 24, 32, 48, 64, 96 and 192 px on light and navy. Decisions for the six icons flagged in review:

| Icon | Accent | Reason |
| --- | --- | --- |
| Containers | The container body, with tint | The container is the subject; the rails stay structure |
| Managed Hosting | The cog | "Managed" is the service; the servers are the base |
| AI Agents | The small agent nodes | Agents are the many small units; the anchors stay navy |
| Networking | The node and its link | The connection point is the network; the globe is context |
| Maintenance | The whole ruler | One complete tool in each colour reads as "tools" |
| Technical Support | The microphone, with tinted ear cups | Speaking to the customer is the service |

## 5. Sizes and clear space

- Supported and tested: 16, 20, 24, 32, 48, 64, 96, 192 px.
- Keep at least 2 px (16 px icons) or 1/12 of the size (larger) clear around an icon.
- At 16 px, prefer outline in dense UI. The duotone accent measures at least 4 rendered pixels at 16 px for 3,882 of the 4,017 two-colour icons (96.6%) (see the coverage report, column `accent_visible_16px`).

## 6. Accessibility

- Decorative icons are hidden from assistive technology by default (`aria-hidden="true"`, `focusable="false"`).
- Meaningful icons need a `title` or `aria-label`; the component then sets `role="img"`.
- Never rely on the orange accent alone to convey state: pair status icons with text.
