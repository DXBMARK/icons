// Small, strict encoders for identifiers that leave this repository: npm registry paths, package
// URLs (purl) in the SBOM and exact-once source rewrites in the build. Each one validates its input
// and throws rather than producing a guessed value.

// npm package names: optional @scope/, then a name. Lowercase letters, digits and - . _ ~ only, the
// name and scope may not start with . or _, and the whole name is at most 214 characters.
const SEGMENT = '[a-z0-9-~][a-z0-9-._~]*';
const NPM_NAME = new RegExp(`^(?:@(${SEGMENT})/)?(${SEGMENT})$`);

/** Splits and validates an npm package name. Throws on anything npm would not accept. */
export function parseNpmName(name) {
  if (typeof name !== 'string' || name.length === 0 || name.length > 214)
    throw new Error(`Not a valid npm package name: ${JSON.stringify(name)}`);
  const m = NPM_NAME.exec(name);
  if (!m) throw new Error(`Not a valid npm package name: ${JSON.stringify(name)}`);
  return { scope: m[1] ?? null, name: m[2] };
}

/**
 * The path of a package document on the npm registry. A scoped name keeps its "@" and encodes the
 * separating slash as %2F (the form the registry documents for scoped packages); every segment is
 * percent-encoded, which leaves a valid name unchanged.
 */
export function npmRegistryPath(name) {
  const p = parseNpmName(name);
  const base = encodeURIComponent(p.name);
  return p.scope === null ? base : `@${encodeURIComponent(p.scope)}%2F${base}`;
}

/**
 * Package URL for an npm package (purl spec, type "npm"): the scope is the namespace and keeps its
 * "@" percent-encoded as %40; namespace, name and version are each percent-encoded.
 * Example: npmPurl('@dxbmark/icons', '1.0.0') === 'pkg:npm/%40dxbmark/icons@1.0.0'.
 */
export function npmPurl(name, version) {
  const p = parseNpmName(name);
  if (typeof version !== 'string' || version.length === 0)
    throw new Error(`A purl needs a version, got ${JSON.stringify(version)}`);
  const ns = p.scope === null ? '' : `${encodeURIComponent(`@${p.scope}`)}/`;
  return `pkg:npm/${ns}${encodeURIComponent(p.name)}@${encodeURIComponent(version)}`;
}

/**
 * Replaces `from` with `to` when `from` occurs exactly once, and throws otherwise. Used for build
 * rewrites of known source text, so a changed source can never pass through silently unrewritten.
 */
export function replaceOnce(source, from, to, label = 'rewrite') {
  const first = source.indexOf(from);
  if (first === -1) throw new Error(`${label}: text not found: ${JSON.stringify(from)}`);
  if (source.indexOf(from, first + from.length) !== -1)
    throw new Error(`${label}: text occurs more than once: ${JSON.stringify(from)}`);
  return source.slice(0, first) + to + source.slice(first + from.length);
}
