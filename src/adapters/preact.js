/* @dxbmark/icons Preact adapter. MIT. Peer: preact >=10 (optional). */
import { h } from 'preact';
import { forwardRef } from 'preact/compat';
import { resolve, sanitizeNodes } from '../core/render.js';
export { DXBMARK_NAVY, DXBMARK_ORANGE } from '../core/render.js';
/** <DxIcon icon={iconHome} variant="duotone" /> */
export const DxIcon = forwardRef(function DxIcon(
  {
    icon,
    size,
    color,
    stroke,
    strokeWidth,
    absoluteStrokeWidth,
    variant,
    primaryColor,
    secondaryColor,
    title,
    class: cls,
    className,
    ...rest
  },
  ref,
) {
  const r = resolve(
    icon,
    {
      size,
      color,
      stroke,
      strokeWidth,
      absoluteStrokeWidth,
      variant,
      primaryColor,
      secondaryColor,
      title,
      className: cls || className,
      labelled: Boolean(rest['aria-label'] || rest['aria-labelledby']),
    },
    sanitizeNodes,
  );
  return h(
    'svg',
    { ...r.attrs, ref, ...rest },
    r.title ? h('title', null, r.title) : null,
    r.children.map(([t, a]) => h(t, a)),
  );
});
export default DxIcon;
