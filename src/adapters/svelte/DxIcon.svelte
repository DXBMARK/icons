<!-- @dxbmark/icons Svelte 5 adapter. MIT. Peer: svelte >=5 (optional). <DxIcon icon={iconHome} variant="duotone" /> -->
<script>
  import { resolve, sanitizeNodes } from "../core/render.js";
  let { icon, size = 24, color = "currentColor", stroke = undefined, strokeWidth = undefined, absoluteStrokeWidth = false, variant = undefined, primaryColor = undefined, secondaryColor = undefined, title = undefined, class: cls = undefined, ...rest } = $props();
  const r = $derived(resolve(icon, { size, color, stroke, strokeWidth, absoluteStrokeWidth, variant, primaryColor, secondaryColor, title, className: cls, labelled: Boolean(rest["aria-label"] || rest["aria-labelledby"]) }, sanitizeNodes));
</script>
<svg {...r.attrs} {...rest}>{#if r.title}<title>{r.title}</title>{/if}{#each r.children as [t, a], i (i)}<svelte:element this={t} {...a} />{/each}</svg>
