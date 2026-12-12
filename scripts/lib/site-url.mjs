// The website's canonical address. GitHub Pages can report the origin as http:// even when HTTPS is enforced,
// so the scheme is always https. Without an origin (local builds) the production address is used.
export const PRODUCTION_ORIGIN = 'https://icons.dxbmark.com';
export function canonicalFrom(origin, base) {
  const o = (origin || PRODUCTION_ORIGIN)
    .trim()
    .replace(/\/+$/, '')
    .replace(/^http:\/\//i, 'https://');
  if (!/^https:\/\/[a-z0-9.-]+(:\d+)?$/i.test(o)) throw new Error(`SITE_ORIGIN is not an https origin: ${origin}`);
  const b = (base || '').trim().replace(/\/+$/, '');
  if (b && !/^\/[A-Za-z0-9._~/-]*$/.test(b)) throw new Error(`SITE_BASE_PATH is not a path: ${base}`);
  return `${o}${b}/`;
}
