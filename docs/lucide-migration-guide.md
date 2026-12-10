# Lucide to @dxbmark/icons migration guide (for future approval)

Nothing in the DXBMARK website changes until this guide is approved.

1. `npm install @dxbmark/icons`.
2. Replace `from "lucide-react"` with `from "@dxbmark/icons/lucide-compat"`. Names stay the same (`Activity`, `ActivityIcon`).
3. Props: `size`, `color`, `strokeWidth`, `absoluteStrokeWidth`, `className` and SVG attributes work as in Lucide.
4. Review the 21 icons marked semantic, approximate or custom in the mapping table. They look different from Lucide.
5. The type `LucideIcon` becomes `DxIcon` (or `Icon`) from `@dxbmark/icons`.
6. Optional: add `variant="duotone"` to marketing sections only. Product UI stays on A. Technology Outline.
7. Later, move to native names (`IconActivity`) and remove the compatibility import.
8. `react-icons` imports (8, mostly brand logos from Simple Icons) are out of scope for this layer. Tabler has 388 brand icons that can replace some of them, subject to trademark review.
