/* @dxbmark/icons React adapter. MIT. Peer: react >=18 (optional for non-React entry points). */
import * as React from 'react';
const { createElement, forwardRef } = React;
import { resolve, variantsOf, sanitizeNodes } from '../core/render.js';
export { DXBMARK_NAVY, DXBMARK_ORANGE } from '../core/render.js';

const camel = (k) =>
  k.startsWith('aria-') || k.startsWith('data-') ? k : k.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const toReact = (attrs) => {
  const o = {};
  for (const k in attrs) o[k === 'class' ? 'className' : camel(k)] = attrs[k];
  return o;
};

/** Default props for every icon below it: variant, size, color, strokeWidth, primaryColor, secondaryColor.
 * Context exists only in client React. In React Server Components icons render without it, so they stay server-safe. */
export const IconContext = typeof React.createContext === 'function' ? /* @__PURE__ */ React.createContext(null) : null;
export function IconProvider({ value, children }) {
  if (!IconContext)
    throw new Error(
      '[@dxbmark/icons] IconProvider uses React context. Render it inside a Client Component ("use client").',
    );
  return createElement(IconContext.Provider, { value }, children);
}
const useDefaults = () =>
  IconContext && typeof React.useContext === 'function' ? React.useContext(IconContext) : null;

/** Build a React component from icon data that did not come from this package (it is sanitised). */
export function createIcon(icon, displayName) {
  return defineIcon(icon, displayName, sanitizeNodes);
}

/** Internal: generated components call this with the package's own build-checked data. */
export function defineIcon(icon, displayName, clean) {
  const Icon = forwardRef(function DxbmarkIcon(props, ref) {
    const ctx = useDefaults() || {};
    const {
      size,
      color,
      stroke,
      strokeWidth,
      absoluteStrokeWidth,
      title,
      className,
      variant,
      primaryColor,
      secondaryColor,
      children,
      ...rest
    } = props;
    const fromCtx = !variant && ctx.variant;
    const r = resolve(
      icon,
      {
        size: size ?? ctx.size,
        color: color ?? ctx.color,
        strokeWidth: strokeWidth ?? stroke ?? ctx.strokeWidth,
        absoluteStrokeWidth: absoluteStrokeWidth ?? ctx.absoluteStrokeWidth,
        variant: variant || ctx.variant,
        primaryColor: primaryColor ?? ctx.primaryColor,
        secondaryColor: secondaryColor ?? ctx.secondaryColor,
        title,
        className,
        quiet: Boolean(fromCtx),
        labelled: Boolean(rest['aria-label'] || rest['aria-labelledby']),
      },
      clean,
    );
    return createElement(
      'svg',
      { ...toReact(r.attrs), ref, ...rest },
      r.title ? createElement('title', { key: 't' }, r.title) : null,
      ...r.children.map(([t, a], i) => createElement(t, { key: i, ...toReact(a) })),
      children,
    );
  });
  Icon.displayName = displayName;
  Icon.variants = variantsOf(icon);
  Icon.iconData = icon;
  return Icon;
}

/** Render any icon data object: <DxIcon icon={iconHome} variant="duotone" /> */
export const DxIcon = /* @__PURE__ */ forwardRef(function DxIcon({ icon, ...props }, ref) {
  return createElement(cache(icon), { ...props, ref });
});
const made = new WeakMap();
function cache(icon) {
  if (!icon || typeof icon !== 'object')
    throw new TypeError(
      '[@dxbmark/icons] Invalid icon data: <DxIcon> needs an icon object, for example icon={iconHome}.',
    );
  let c = made.get(icon);
  if (!c) {
    c = createIcon(icon, 'DxIcon');
    made.set(icon, c);
  }
  return c;
}
