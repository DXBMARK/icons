/* @dxbmark/icons core renderer. MIT. Framework-independent: no dependencies.
 * Icon data: { id, o?: outline nodes, fl?: filled nodes, r?: duotone roles { a: accent indices, f: tint-fill indices } }
 * A node is [tag, attrs]. Duotone is built from the outline geometry plus the colour roles, so the artwork is never redrawn. */
export const DXBMARK_NAVY = '#0A1F46';
export const DXBMARK_ORANGE = '#F97E1B';
export const DUOTONE_FILL_OPACITY = '0.16';

/** @returns {string[]} variants this icon supports */
export function variantsOf(icon) {
  const v = [];
  const o = Array.isArray(icon.o);
  if (o) v.push('outline');
  if (o && icon.r && typeof icon.r === 'object') v.push('duotone');
  if (Array.isArray(icon.fl)) v.push('filled');
  return v;
}
export function defaultVariantOf(icon) {
  return Array.isArray(icon.o) ? 'outline' : 'filled';
}
const warned = new Set();
// Written as `process.env.NODE_ENV` so bundlers (Vite, webpack, esbuild) replace it; guarded for browsers without a bundler.
// @ts-ignore process is provided by Node and by bundlers
const isDev = () => typeof process !== 'undefined' && !!process.env && process.env.NODE_ENV !== 'production';

/** Pick the variant to render. Unsupported -> default variant (warns once in development unless quiet). */
export function pickVariant(icon, requested, quiet) {
  const def = defaultVariantOf(icon);
  if (!requested) return def;
  if (variantsOf(icon).includes(requested)) return requested;
  if (!quiet && isDev() && !warned.has(icon.id + requested)) {
    warned.add(icon.id + requested);
    console.warn(
      `[@dxbmark/icons] "${icon.id}" has no "${requested}" variant. Rendering "${def}". Supported: ${variantsOf(icon).join(', ')}.`,
    );
  }
  return def;
}

/* ---------- Input safety ----------
 * Trust model. Icon data shipped in this package is generated and checked at build time (path elements only).
 * Everything else is treated as untrusted: icon objects a caller builds, and option values (size, colours,
 * class, title, extra attributes). The renderer therefore:
 *  - renders only plain shape elements (SHAPES) from icon data, never script, foreignObject, use, image or a, and
 *  - keeps an attribute only if its name is a plain SVG name and is not an event handler (on*), a link
 *    (href, xlink:href, src) or a style, and its value carries no url(), javascript:, data: or expression().
 *  - All values are escaped in toSvg.
 * Anything removed is dropped silently in production and reported once per kind in development. */
const SHAPES = new Set(['path', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'rect']);
const NAME_RE = /^[a-zA-Z][a-zA-Z0-9:._-]*$/;
const BAD_NAME_RE =
  /^(on|xmlns:)|^(href|xlink:href|src|style|srcdoc|formaction|action|begin|end|attributename|values|from|to|by)$/i;
const BAD_VALUE_RE = /url\s*\(|javascript\s*:|vbscript\s*:|data\s*:|expression\s*\(|[<>]/i;
const say = new Set();
function note(kind, detail) {
  if (!isDev() || say.has(kind)) return;
  say.add(kind);
  console.warn(`[@dxbmark/icons] ${kind}: ${detail} (removed)`);
}
/** True if an attribute name and value are safe to emit. */
export function isSafeAttribute(name, value) {
  if (typeof name !== 'string' || !NAME_RE.test(name) || BAD_NAME_RE.test(name)) return false;
  if (value === null || value === undefined) return false;
  if (typeof value !== 'string' && typeof value !== 'number' && typeof value !== 'boolean') return false;
  if (typeof value === 'number' && !Number.isFinite(value)) return false;
  return !BAD_VALUE_RE.test(String(value));
}
const cache = new WeakMap();
/** Untrusted icon data: keep plain shape elements and safe attributes only (cached per node array). */
export function sanitizeNodes(nodes) {
  if (!Array.isArray(nodes)) return [];
  const hit = cache.get(nodes);
  if (hit) return hit;
  const out = [];
  for (const n of nodes) {
    if (!Array.isArray(n) || typeof n[0] !== 'string') {
      note('Malformed icon node', 'expected [tag, attributes]');
      continue;
    }
    const tag = n[0].toLowerCase();
    if (!SHAPES.has(tag)) {
      note('Unsupported element', `<${n[0]}>`);
      continue;
    }
    const at = {};
    const src = n[1] && typeof n[1] === 'object' ? n[1] : {};
    for (const k of Object.keys(src)) {
      if (k === 'key') continue;
      if (isSafeAttribute(k, src[k])) at[k] = src[k];
      else note('Unsafe attribute in icon data', k);
    }
    out.push([tag, at]);
  }
  cache.set(nodes, out);
  return out;
}

/** Trusted icon data shipped in this package: checked at build time, used as is. */
const trusted = (nodes) => (Array.isArray(nodes) ? nodes : []);
/** Nodes for a variant. Colour tokens "primary" and "secondary" are resolved by resolve().
 * Pass sanitizeNodes as `clean` for icon data that did not come from this package. */
export function nodesOf(icon, variant, clean = trusted) {
  if (variant === 'filled') return clean(icon.fl);
  const o = clean(icon.o);
  if (variant !== 'duotone') return o;
  const roles = icon.r || {};
  const a = Array.isArray(roles.a) ? roles.a : [];
  const f = Array.isArray(roles.f) ? roles.f : [];
  const out = [];
  for (const i of f) {
    if (!o[i]) continue;
    const [t, at] = o[i];
    out.push([t, { ...at, fill: 'secondary', 'fill-opacity': DUOTONE_FILL_OPACITY, stroke: 'none' }]);
  }
  o.forEach(([t, at], i) => out.push([t, { ...at, stroke: a.includes(i) ? 'secondary' : 'primary' }]));
  return out;
}

/* ---------- Option parsing ---------- */
const LENGTH_RE = /^(\d+(\.\d+)?|\.\d+)(px|em|rem|ex|ch|%|vh|vw|vmin|vmax|pt|pc|cm|mm|in|cqw|cqh)?$/;
/** Parse size. Returns { value, px }: value goes into width/height, px is the size in pixels when known (else null). */
export function parseSize(size) {
  if (size === undefined || size === null || size === '') return { value: 24, px: 24 };
  if (typeof size === 'number') {
    if (Number.isFinite(size) && size >= 0) return { value: size, px: size };
    note('Invalid size', String(size));
    return { value: 24, px: 24 };
  }
  if (typeof size === 'string') {
    const s = size.trim();
    const m = LENGTH_RE.exec(s);
    if (m && Number.isFinite(Number(m[1]))) {
      const unit = m[3] || '';
      if (unit === '' || unit === 'px') return { value: unit ? s : Number(m[1]), px: Number(m[1]) };
      return { value: s, px: null };
    }
  }
  note('Invalid size', String(size));
  return { value: 24, px: 24 };
}
/** Parse a stroke width. Non-finite, negative or non-numeric values fall back to 2. */
export function parseStroke(v) {
  if (v === undefined || v === null || v === '') return 2;
  const n =
    typeof v === 'number' ? v : typeof v === 'string' && /^\s*(\d+(\.\d+)?|\.\d+)\s*$/.test(v) ? Number(v) : NaN;
  if (Number.isFinite(n) && n >= 0) return n;
  note('Invalid stroke width', String(v));
  return 2;
}
const round = (n) => Number(n.toPrecision(6));
/** Accept a colour value only if it is a plain CSS colour (no url(), script or markup). */
function safeColor(v, fallback) {
  if (v === undefined || v === null || v === '') return fallback;
  if (typeof v === 'string' && v.length <= 200 && !BAD_VALUE_RE.test(v) && !/[;{}"'`\\]/.test(v)) return v;
  note('Unsafe colour value', String(v).slice(0, 40));
  return fallback;
}

/**
 * Resolve an icon into SVG attributes (kebab-case) and child nodes. Every adapter renders this.
 * Never produces NaN, Infinity or unsafe attributes.
 * @param {any} icon icon data (shipped data or a caller-built object; see the input safety notes)
 * @param {{size?: number|string, color?: string, stroke?: number|string, strokeWidth?: number|string, absoluteStrokeWidth?: boolean, variant?: string, primaryColor?: string, secondaryColor?: string, title?: string, className?: string, quiet?: boolean, labelled?: boolean}} [o]
 * @param {(nodes: any) => any[]} [clean] node filter; sanitizeNodes for icon data from outside this package
 */
export function resolve(icon, o = {}, clean = trusted) {
  if (!icon || typeof icon !== 'object' || (!Array.isArray(icon.o) && !Array.isArray(icon.fl)))
    throw new TypeError(
      '[@dxbmark/icons] Invalid icon data: expected an object with outline (o) or filled (fl) nodes.',
    );
  const { value: size, px } = parseSize(o.size);
  const color = safeColor(o.color, 'currentColor');
  const variant = pickVariant(icon, o.variant, o.quiet);
  let sw = parseStroke(o.strokeWidth ?? o.stroke);
  let nonScaling = false;
  if (o.absoluteStrokeWidth) {
    if (px)
      sw = (sw * 24) / px; // size known in pixels: scale the stroke so it stays sw pixels wide
    else if (px === null) nonScaling = true; // CSS length (em, rem, %): let the browser keep the stroke at sw pixels
  }
  sw = round(sw);
  const P = safeColor(o.primaryColor, color);
  const S = safeColor(o.secondaryColor, variant === 'duotone' ? DXBMARK_ORANGE : color);
  const attrs = { xmlns: 'http://www.w3.org/2000/svg', width: size, height: size, viewBox: '0 0 24 24' };
  if (variant === 'filled') Object.assign(attrs, { fill: color, stroke: 'none' });
  else
    Object.assign(attrs, {
      fill: 'none',
      stroke: P,
      'stroke-width': sw,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    });
  const cls = typeof o.className === 'string' ? o.className.replace(/[<>"'`]/g, '').trim() : '';
  attrs.class = [
    'dxi',
    'dxi-' + String(icon.id || 'icon').replace(/[^a-zA-Z0-9-]/g, ''),
    variant === 'duotone' ? 'dxi-duotone' : null,
    cls || null,
  ]
    .filter(Boolean)
    .join(' ');
  const title = o.title === undefined || o.title === null || o.title === '' ? null : String(o.title);
  if (title || o.labelled) attrs.role = 'img';
  else {
    attrs['aria-hidden'] = 'true';
    attrs.focusable = 'false';
  }
  const children = nodesOf(icon, variant, clean).map(([t, at]) => {
    const p = {};
    for (const k in at) {
      if (k === 'key') continue;
      const v = at[k];
      p[k] = v === 'primary' ? P : v === 'secondary' ? S : v;
    }
    if (nonScaling && variant !== 'filled') p['vector-effect'] = 'non-scaling-stroke';
    return [t, p];
  });
  return { variant, attrs, children, title };
}

const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
/**
 * Render an icon to an SVG string (Node, Astro, server templates, build tools).
 * @param {any} icon icon data
 * @param {Parameters<typeof resolve>[1] & {attributes?: Record<string, string | number | boolean>}} [o] options; extra attributes are filtered by isSafeAttribute
 */
export function toSvg(icon, o = {}) {
  const extraIn = o.attributes && typeof o.attributes === 'object' ? o.attributes : {};
  const labelled = Boolean(o.labelled || extraIn['aria-label'] || extraIn['aria-labelledby']);
  const r = resolve(icon, { ...o, labelled }, sanitizeNodes);
  const taken = new Set(Object.keys(r.attrs).map((k) => k.toLowerCase()));
  const extra = {};
  for (const k of Object.keys(extraIn)) {
    if (taken.has(k.toLowerCase())) note('Reserved attribute (use the matching option instead)', k);
    else if (isSafeAttribute(k, extraIn[k])) {
      extra[k] = extraIn[k];
      taken.add(k.toLowerCase());
    } else note('Unsafe extra attribute', k);
  }
  const a = Object.entries({ ...r.attrs, ...extra })
    .map(([k, v]) => `${k}="${esc(v)}"`)
    .join(' ');
  return `<svg ${a}>${r.title ? `<title>${esc(r.title)}</title>` : ''}${r.children
    .map(
      ([t, p]) =>
        `<${t} ${Object.entries(p)
          .map(([k, v]) => `${k}="${esc(v)}"`)
          .join(' ')}/>`,
    )
    .join('')}</svg>`;
}
