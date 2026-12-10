/* @dxbmark/icons core renderer. MIT. Framework-independent: no dependencies.
 * Icon data: { id, o?: outline nodes, fl?: filled nodes, r?: duotone roles { a: accent indices, f: tint-fill indices } }
 * A node is [tag, attrs]. Duotone is built from the outline geometry plus the colour roles, so the artwork is never redrawn. */
export const DXBMARK_NAVY = "#0A1F46";
export const DXBMARK_ORANGE = "#F97E1B";
export const DUOTONE_FILL_OPACITY = "0.16";

/** @returns {string[]} variants this icon supports */
export function variantsOf(icon) {
  const v = [];
  if (icon.o) v.push("outline");
  if (icon.o && icon.r) v.push("duotone");
  if (icon.fl) v.push("filled");
  return v;
}
export function defaultVariantOf(icon) {
  return icon.o ? "outline" : "filled";
}
const warned = new Set();
const isDev = () =>
  typeof process !== "undefined" &&
  process.env &&
  process.env.NODE_ENV !== "production";

/** Pick the variant to render. Unsupported -> default variant (warns once in development unless quiet). */
export function pickVariant(icon, requested, quiet) {
  const def = defaultVariantOf(icon);
  if (!requested) return def;
  if (variantsOf(icon).includes(requested)) return requested;
  if (!quiet && isDev() && !warned.has(icon.id + requested)) {
    warned.add(icon.id + requested);
    console.warn(
      `[@dxbmark/icons] "${icon.id}" has no "${requested}" variant. Rendering "${def}". Supported: ${variantsOf(icon).join(", ")}.`,
    );
  }
  return def;
}

/** Nodes for a variant. Colour tokens "primary" and "secondary" are resolved by paint(). */
export function nodesOf(icon, variant) {
  if (variant === "filled") return icon.fl;
  if (variant !== "duotone") return icon.o;
  const { a = [], f = [] } = icon.r;
  const out = [];
  for (const i of f) {
    const [t, at] = icon.o[i];
    out.push([
      t,
      {
        ...at,
        fill: "secondary",
        "fill-opacity": DUOTONE_FILL_OPACITY,
        stroke: "none",
      },
    ]);
  }
  icon.o.forEach(([t, at], i) =>
    out.push([t, { ...at, stroke: a.includes(i) ? "secondary" : "primary" }]),
  );
  return out;
}

/* ---------- Input checks ----------
 * Trust model: icon data shipped in this package is trusted and generated at build time.
 * Everything a caller passes (props, colours, extra attributes, or icon data built elsewhere) is treated as untrusted:
 * values are escaped, unsafe names and external references are dropped, and numbers that cannot render are replaced by defaults.
 * The output is safe to insert as markup. It is not a general SVG sanitiser: do not pass arbitrary third-party SVG through it. */
const once = (what, v, use) => {
  if (isDev() && !warned.has(what + v)) {
    warned.add(what + v);
    console.warn(
      `[@dxbmark/icons] Ignored ${what} ${JSON.stringify(v)}${use ? ", using " + use : ""}.`,
    );
  }
};
const TAGS = /^(path|circle|ellipse|line|polyline|polygon|rect|g)$/;
const NUM = "(?:\\d+(?:\\.\\d+)?|\\.\\d+)";
const PX = new RegExp(`^${NUM}(px)?$`, "i");
const LEN = new RegExp(
  `^${NUM}(r?em|%|ex|ch|cap|r?lh|[sld]?v[wh]|vmin|vmax|pt|pc|cm|mm|in|q)$`,
  "i",
);
/** True when a value could load or run something: script or data URLs, CSS expressions, markup, or url() outside the document. */
export const isUnsafeValue = (v) =>
  /javascript:|vbscript:|data:|expression\(|[<>]|url\(\s*(?!['"]?#)/i.test(
    String(v),
  );
/** True when an attribute name may be written: well formed, not an event handler, not a link, not style. */
export const isSafeAttributeName = (k) =>
  /^[a-z_][-\w.:]*$/i.test(k) && !/^on|(^|:)href$|^style$/i.test(k);
const ok = (v) =>
  (typeof v === "string" || typeof v === "number") && !isUnsafeValue(v);
const round = (n) => Math.round(n * 1e4) / 1e4;

/** Normalise a size. Returns { value, px } where px is the size in CSS pixels, or null for relative lengths such as "1em". */
export function normaliseSize(size) {
  if (size == null || size === "") return { value: 24, px: 24 };
  if (typeof size === "number" && size >= 0 && size < Infinity)
    return { value: size, px: size };
  const s = typeof size === "string" ? size.trim() : "";
  if (PX.test(s)) return { value: s, px: parseFloat(s) };
  if (LEN.test(s)) return { value: s, px: null };
  once("size", size, 24);
  return { value: 24, px: 24 };
}

/** Stroke width to write, and whether the stroke must ignore scaling (relative sizes with absoluteStrokeWidth). */
export function strokeFor(strokeWidth, absolute, px) {
  let sw = strokeWidth == null || strokeWidth === "" ? 2 : Number(strokeWidth);
  if (!(sw >= 0 && sw < Infinity)) {
    once("strokeWidth", strokeWidth, 2);
    sw = 2;
  }
  const scale = absolute && px ? 24 / px : 1;
  return {
    width: round(sw * scale),
    nonScaling: Boolean(absolute) && px === null,
  };
}

/** A colour from the caller. Unsafe values (external url(), script, markup, quotes) fall back. */
export function safeColour(v, fallback) {
  if (v == null || v === "") return fallback;
  if (typeof v === "string" && ok(v) && !/["'`;{}\\]/.test(v)) return v;
  once("colour", v, fallback);
  return fallback;
}

const clean = new WeakMap();
function cleanNodes(nodes) {
  if (!Array.isArray(nodes)) return nodes;
  let c = clean.get(nodes);
  if (!c) {
    c = [];
    for (const n of nodes) {
      if (!Array.isArray(n) || !TAGS.test(n[0])) {
        once("element", n && n[0]);
        continue;
      }
      const p = {};
      for (const k in n[1]) {
        if (k !== "key" && isSafeAttributeName(k) && ok(n[1][k]))
          p[k] = n[1][k];
        else if (k !== "key") once("attribute", k);
      }
      c.push([n[0], p]);
    }
    clean.set(nodes, c);
  }
  return c;
}
const safeIcons = new WeakMap();
/** Icon data with unsafe elements and attributes removed. Cached per object, so package data is checked once. */
export function safeIcon(icon) {
  let s = safeIcons.get(icon);
  if (!s)
    safeIcons.set(
      icon,
      (s = {
        ...icon,
        id: /^[a-z0-9-]+$/i.test(icon.id) ? icon.id : "custom",
        o: cleanNodes(icon.o),
        fl: cleanNodes(icon.fl),
      }),
    );
  return s;
}

/**
 * Resolve an icon into SVG attributes (kebab-case) and child nodes. Every adapter renders this.
 * @param {object} icon icon data
 * @param {{size?: number|string, color?: string, stroke?: number|string, strokeWidth?: number|string, absoluteStrokeWidth?: boolean, variant?: string, primaryColor?: string, secondaryColor?: string, title?: string, className?: string, quiet?: boolean}} [o]
 */
export function resolve(rawIcon, o = {}) {
  const icon = safeIcon(rawIcon);
  const { value: size, px } = normaliseSize(o.size);
  const color = safeColour(o.color, "currentColor");
  const variant = pickVariant(icon, o.variant, o.quiet);
  const { width: sw, nonScaling } = strokeFor(
    o.strokeWidth ?? o.stroke,
    o.absoluteStrokeWidth,
    px,
  );
  const P = safeColour(o.primaryColor, color);
  const S = safeColour(
    o.secondaryColor,
    variant === "duotone" ? DXBMARK_ORANGE : color,
  );
  const attrs = {
    xmlns: "http://www.w3.org/2000/svg",
    width: size,
    height: size,
    viewBox: "0 0 24 24",
  };
  if (variant === "filled")
    Object.assign(attrs, { fill: color, stroke: "none" });
  else
    Object.assign(attrs, {
      fill: "none",
      stroke: P,
      "stroke-width": sw,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    });
  const cls = typeof o.className === "string" ? o.className : null;
  attrs.class = [
    "dxi",
    "dxi-" + icon.id,
    variant === "duotone" ? "dxi-duotone" : null,
    cls,
  ]
    .filter(Boolean)
    .join(" ");
  if (o.title || o.labelled) attrs.role = "img";
  else {
    attrs["aria-hidden"] = "true";
    attrs.focusable = "false";
  }
  const children = nodesOf(icon, variant).map(([t, at]) => {
    const p = {};
    for (const k in at) {
      if (k === "key") continue;
      const v = at[k];
      p[k] = v === "primary" ? P : v === "secondary" ? S : v;
    }
    if (nonScaling && variant !== "filled")
      p["vector-effect"] = "non-scaling-stroke";
    return [t, p];
  });
  return { variant, attrs, children, title: o.title ? String(o.title) : null };
}

const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
/** Render an icon to an SVG string (Node, Astro, server templates, build tools). */
export function toSvg(icon, o = {}) {
  const r = resolve(icon, o);
  const extra = {};
  for (const [k, v] of Object.entries(o.attributes || {})) {
    if (
      isSafeAttributeName(k) &&
      (typeof v === "string" || typeof v === "number") &&
      !isUnsafeValue(v)
    )
      extra[k] = v;
    else
      once(
        "extra:" + k,
        `attribute "${k}" was not written. Event handlers, links, style and external references are not allowed.`,
      );
  }
  const a = Object.entries({ ...r.attrs, ...extra })
    .map(([k, v]) => `${k}="${esc(v)}"`)
    .join(" ");
  return `<svg ${a}>${r.title ? `<title>${esc(r.title)}</title>` : ""}${r.children
    .map(
      ([t, p]) =>
        `<${t} ${Object.entries(p)
          .map(([k, v]) => `${k}="${esc(v)}"`)
          .join(" ")}/>`,
    )
    .join("")}</svg>`;
}
