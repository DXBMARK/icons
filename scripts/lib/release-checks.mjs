// Release checks for .github/workflows/release.yml, used by scripts/release/release-checks.mjs.
// Every check fails closed: anything that is not a clear, expected answer stops the release.
// Nothing here retries.
//
//   node scripts/release/release-checks.mjs manifest <package.json> <tag>
//   node scripts/release/release-checks.mjs licence <LICENSE> <THIRD_PARTY_NOTICES.md>
//   node scripts/release/release-checks.mjs registry <version>
//
// `registry` prints one state and exits with its code:
//   absent           0  the package exists on npm and this version is not published
//   package-missing  10 npm answered "not found" for the whole package (no version can exist yet)
//   published        11 this version is already published, so nothing may be staged
//   unknown          12 any other answer: network error, timeout, HTTP 429, 401, 403, 5xx, bad JSON
//
// The public registry document does not list versions that are waiting in npm's staging area.
// Those can only be seen with `npm stage list`, which needs the owner's own npm session, so the
// owner checks the staging queue before approving the npm-release environment.

export const PACKAGE = '@dxbmark/icons';
export const REPOSITORY = 'DXBMARK/icons';
export const REGISTRY = 'https://registry.npmjs.org/';
const REPOSITORY_URLS = new Set([
  `git+https://github.com/${REPOSITORY}.git`,
  `https://github.com/${REPOSITORY}.git`,
  `https://github.com/${REPOSITORY}`,
]);
// The SemVer 2.0.0 reference pattern from semver.org, without build metadata (npm ignores it, so a
// release version never carries it). Pre-release identifiers must be non-empty, and numeric ones
// must not have leading zeros: 1.0.0-., 1.0.0-01 and 1.0.0-rc..1 are refused.
const ID = '(?:0|[1-9]\\d*|\\d*[a-zA-Z-][0-9a-zA-Z-]*)';
export const SEMVER = new RegExp(`^(0|[1-9]\\d*)\\.(0|[1-9]\\d*)\\.(0|[1-9]\\d*)(?:-${ID}(?:\\.${ID})*)?$`);
const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

export const EXIT = { absent: 0, 'package-missing': 10, published: 11, unknown: 12 };

/** Checks the manifest read from inside the tested tarball. Returns a list of problems. */
export function checkManifest(manifest, tag) {
  const problems = [];
  if (!isPlainObject(manifest)) return ['package.json could not be read'];
  if (manifest.name !== PACKAGE) problems.push(`name is ${JSON.stringify(manifest.name)}, expected ${PACKAGE}`);
  if (typeof manifest.version !== 'string' || !SEMVER.test(manifest.version))
    problems.push(`version ${JSON.stringify(manifest.version)} is not a valid release version`);
  if (!/^v\d/.test(String(tag)) || `v${manifest.version}` !== tag)
    problems.push(`tag ${JSON.stringify(tag)} does not match version ${JSON.stringify(manifest.version)}`);
  if (manifest.private !== undefined && manifest.private !== false)
    problems.push('the package is marked private. Remove "private" only in an approved release pull request');
  const repo = typeof manifest.repository === 'string' ? manifest.repository : manifest.repository?.url;
  if (!REPOSITORY_URLS.has(repo)) problems.push(`repository is ${JSON.stringify(repo)}, expected ${REPOSITORY}`);
  const access = manifest.publishConfig?.access;
  if (access !== undefined && access !== 'public') problems.push(`publishConfig.access is ${JSON.stringify(access)}`);
  const registry = manifest.publishConfig?.registry;
  if (registry !== undefined && registry.replace(/\/?$/, '/') !== REGISTRY)
    problems.push(`publishConfig.registry is ${JSON.stringify(registry)}, only ${REGISTRY} is allowed`);
  return problems;
}

/** Turns one registry answer into a state. Anything unexpected is "unknown". */
export function classify({ status, body, error }, version) {
  if (error || typeof status !== 'number') return { state: 'unknown', why: `no answer from the registry (${error})` };
  let doc;
  try {
    doc = JSON.parse(body);
  } catch {
    return { state: 'unknown', why: `HTTP ${status} with a body that is not JSON` };
  }
  if (status === 404) {
    // npm answers {"error":"Not found"} for a package that does not exist. Any other 404 is not trusted.
    return isPlainObject(doc) && /^not found$/i.test(String(doc.error))
      ? { state: 'package-missing', why: `npm has no package named ${PACKAGE}` }
      : { state: 'unknown', why: 'HTTP 404 without npm’s "Not found" answer' };
  }
  if (status !== 200) return { state: 'unknown', why: `HTTP ${status}` };
  // A package document must be an object with this name, a versions object and a dist-tags object.
  // Arrays, null and other shapes are malformed and never read as "not published".
  if (!isPlainObject(doc) || doc.name !== PACKAGE || !isPlainObject(doc.versions) || !isPlainObject(doc['dist-tags']))
    return { state: 'unknown', why: 'HTTP 200 but not a well-formed registry document for this package' };
  if (Object.hasOwn(doc.versions, version)) return { state: 'published', why: `${PACKAGE}@${version} is published` };
  return { state: 'absent', why: `${PACKAGE} exists and ${version} is not published` };
}

/** Asks the official npm registry once. No retry: an ambiguous answer stops the release. */
export async function registryState(version, { fetchImpl = fetch, timeoutMs = 15000 } = {}) {
  const url = `${REGISTRY}${PACKAGE.replace('/', '%2F')}`;
  try {
    const res = await fetchImpl(url, {
      headers: { accept: 'application/json', 'cache-control': 'no-cache' },
      redirect: 'error',
      signal: globalThis.AbortSignal.timeout(timeoutMs),
    });
    return classify({ status: res.status, body: await res.text() }, version);
  } catch (e) {
    return classify({ error: e?.name || 'request failed' }, version);
  }
}

/**
 * Checks LICENSE and THIRD_PARTY_NOTICES.md read from inside the tested tarball. A missing, empty or
 * draft file is a problem: these checks never pass by default.
 */
export function checkLicence(licence, notices) {
  const problems = [];
  if (typeof licence !== 'string' || !licence.trim()) problems.push('LICENSE is missing or empty');
  else {
    if (!/^MIT License\s*\n/.test(licence)) problems.push('LICENSE does not start with "MIT License"');
    if (!licence.includes('Copyright (c) 2026 DXBMARK LLC')) problems.push('LICENSE has no DXBMARK LLC copyright line');
    if (!licence.includes('Permission is hereby granted, free of charge'))
      problems.push('LICENSE does not contain the MIT permission notice');
    if (/^\s*DRAFT/im.test(licence) || /pending approval/i.test(licence)) problems.push('LICENSE is still a draft');
  }
  if (typeof notices !== 'string' || !notices.trim()) problems.push('THIRD_PARTY_NOTICES.md is missing or empty');
  else if (!/Tabler Icons/.test(notices) || !notices.includes('Copyright (c) 2020-2026 Paweł Kuna'))
    problems.push('THIRD_PARTY_NOTICES.md does not carry the Tabler Icons MIT notice');
  return problems;
}
