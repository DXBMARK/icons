/* @dxbmark/icons React Native adapter. MIT. Peers: react, react-native-svg >=13 (optional). EXPERIMENTAL: not device-tested. */
import { createElement as h, forwardRef } from "react";
import Svg, { Path } from "react-native-svg";
import { resolve } from "../core/render.js";
export { DXBMARK_NAVY, DXBMARK_ORANGE } from "../core/render.js";
const camel = (k) => k.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const rn = (a) => {
  const o = {};
  for (const k in a)
    if (!["xmlns", "class", "role", "aria-hidden", "focusable"].includes(k))
      o[camel(k)] = a[k];
  return o;
};
/** <DxIcon icon={iconHome} variant="duotone" accessibilityLabel="Home" /> */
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
    ...rest
  },
  ref,
) {
  const r = resolve(icon, {
    size,
    color,
    stroke,
    strokeWidth,
    absoluteStrokeWidth,
    variant,
    primaryColor,
    secondaryColor,
    quiet: true,
  });
  return h(
    Svg,
    {
      ...rn(r.attrs),
      accessible: Boolean(rest.accessibilityLabel),
      ref,
      ...rest,
    },
    r.children.map(([, a], i) => h(Path, { key: i, ...rn(a) })),
  );
});
export default DxIcon;
