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

import { createHash } from 'node:crypto';
import { npmRegistryPath } from './encoding.mjs';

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
    // The error field must be exactly the string "Not found" and the only field: an array such as
    // ["Not found"], another type or extra fields are not npm's answer and stay unknown.
    return isPlainObject(doc) &&
      typeof doc.error === 'string' &&
      doc.error === 'Not found' &&
      Object.keys(doc).length === 1
      ? { state: 'package-missing', why: `npm has no package named ${PACKAGE}` }
      : { state: 'unknown', why: 'HTTP 404 without npm’s "Not found" answer' };
  }
  if (status !== 200) return { state: 'unknown', why: `HTTP ${status}` };
  // A package document must be an object with this name, a versions object and a dist-tags object.
  // Arrays, null and other shapes are malformed and never read as "not published".
  const malformed = wellFormedProblem(doc);
  if (malformed) return { state: 'unknown', why: `HTTP 200 but not a well-formed registry document: ${malformed}` };
  if (Object.hasOwn(doc.versions, version)) return { state: 'published', why: `${PACKAGE}@${version} is published` };
  return { state: 'absent', why: `${PACKAGE} exists and ${version} is not published` };
}

/**
 * Returns why an HTTP 200 package document is not trustworthy, or '' when it is. A package that exists
 * on npm always has at least one version and a "latest" dist-tag, so empty objects are refused, and
 * every version entry and dist-tag must agree with each other.
 */
export function wellFormedProblem(doc) {
  if (!isPlainObject(doc)) return 'not an object';
  if (doc.name !== PACKAGE) return `name is ${JSON.stringify(doc.name)}`;
  const { versions } = doc;
  const tags = doc['dist-tags'];
  if (!isPlainObject(versions)) return 'versions is not an object';
  if (!isPlainObject(tags)) return 'dist-tags is not an object';
  const keys = Object.keys(versions);
  if (keys.length === 0) return 'versions is empty';
  for (const v of keys) {
    if (!SEMVER.test(v)) return `version key ${JSON.stringify(v)} is not a valid version`;
    const entry = versions[v];
    if (!isPlainObject(entry) || entry.name !== PACKAGE || entry.version !== v)
      return `version entry ${JSON.stringify(v)} does not describe ${PACKAGE}@${v}`;
  }
  const tagNames = Object.keys(tags);
  if (tagNames.length === 0) return 'dist-tags is empty';
  if (!Object.hasOwn(tags, 'latest')) return 'dist-tags has no "latest" tag';
  for (const t of tagNames) {
    if (typeof tags[t] !== 'string' || !Object.hasOwn(versions, tags[t]))
      return `dist-tag ${JSON.stringify(t)} does not point to a listed version`;
  }
  return '';
}

/** URL of this package's document on the official registry: @dxbmark%2Ficons. */
export const registryUrl = (name = PACKAGE) => `${REGISTRY}${npmRegistryPath(name)}`;

/** Asks the official npm registry once. No retry: an ambiguous answer stops the release. */
export async function registryState(version, { fetchImpl = fetch, timeoutMs = 15000 } = {}) {
  const url = registryUrl();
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
 * The approved licence files, pinned by SHA-256 of their exact bytes as shipped in package/. A
 * truncated licence, an incomplete notice or any other edit changes the hash and stops the release.
 * Changing either file therefore needs a reviewed pull request that also updates these hashes; the
 * unit tests check that the pins match the files in package/ and that the Tabler notice is the
 * upstream MIT text.
 */
export const APPROVED_LICENCE_SHA256 = {
  LICENSE: '1a610dc467547227e2526658364ccd1d6c157be95ad641f6d6ccb79e7e44016e',
  'THIRD_PARTY_NOTICES.md': '6631d6144593158f9a9dc0f626c03c9ba44aa083c41bd560e5e1832278fdb7ee',
};
const sha256 = (text) => createHash('sha256').update(text, 'utf8').digest('hex');

/**
 * Checks LICENSE and THIRD_PARTY_NOTICES.md read from inside the tested tarball. A missing, empty,
 * draft, truncated or otherwise changed file is a problem: these checks never pass by default.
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
    if (sha256(licence) !== APPROVED_LICENCE_SHA256.LICENSE)
      problems.push('LICENSE is not the approved text (SHA-256 differs: truncated or changed)');
  }
  if (typeof notices !== 'string' || !notices.trim()) problems.push('THIRD_PARTY_NOTICES.md is missing or empty');
  else {
    if (!/Tabler Icons/.test(notices) || !notices.includes('Copyright (c) 2020-2026 Paweł Kuna'))
      problems.push('THIRD_PARTY_NOTICES.md does not carry the Tabler Icons MIT notice');
    if (sha256(notices) !== APPROVED_LICENCE_SHA256['THIRD_PARTY_NOTICES.md'])
      problems.push('THIRD_PARTY_NOTICES.md is not the approved text (SHA-256 differs: incomplete or changed)');
  }
  return problems;
}

// ---- release modes --------------------------------------------------------------------------------
// The repository variable NPM_RELEASE_MODE chooses what the release workflow may send to npm:
//   bootstrap  (also when unset)  checks, checksums and the release-tarball artifact. Nothing is sent to npm.
//   stage      one `npm stage publish`, after the owner approves the npm-release environment.
//   direct     one `npm publish` with an OIDC credential, after the owner approves the npm-release environment.
// Anything else stops the release. stage and direct need the package to exist already, because npm can bind a
// trusted publisher only to an existing package, and they need a clear "this version is absent" from the registry.
export const MODES = ['bootstrap', 'stage', 'direct'];

/** Returns { mode } or { error }. `raw` is the variable as set (empty means bootstrap). */
export function decideMode(raw, registry) {
  const mode = raw === undefined || raw === null || raw === '' ? 'bootstrap' : String(raw);
  if (!MODES.includes(mode)) return { error: `NPM_RELEASE_MODE must be one of ${MODES.join(', ')}, not ${JSON.stringify(mode)}` };
  if (mode === 'bootstrap') return { mode };
  if (registry === 'package-missing')
    return { error: `NPM_RELEASE_MODE is '${mode}' but the package does not exist yet, so no trusted publisher can exist. Use bootstrap.` };
  if (registry !== 'absent') return { error: `NPM_RELEASE_MODE is '${mode}' and the registry answer was ${JSON.stringify(registry)}. Only a clear 'absent' allows sending a version to npm.` };
  return { mode };
}; // prettier-ignore

/** The dist-tag a version is published under: stable versions go to latest, pre-releases to next. */
export function distTagFor(version) {
  if (typeof version !== 'string' || !SEMVER.test(version)) throw new Error(`not a release version: ${version}`);
  return version.includes('-') ? 'next' : 'latest';
}

// ---- after a direct publication (read only) ----------------------------------------------------------
// `published` prints one state and exits with its code:
//   confirmed   0   the version is listed, its dist.integrity is the tested SHA-512 and the dist-tag points to it
//   processing  20  the registry does not list the version yet (it can take a few minutes to appear)
//   mismatch    21  the version is listed but its integrity or dist-tag is not what was tested
//   unknown     12  no clear answer
export const PUBLISHED_EXIT = { confirmed: 0, processing: 20, mismatch: 21, unknown: 12 };

/** Reads one registry document for a version that was just published. */
export function classifyPublished({ status, body, error }, version, sha512) {
  if (error || typeof status !== 'number') return { state: 'unknown', why: `no answer from the registry (${error})` };
  let doc;
  try {
    doc = JSON.parse(body);
  } catch {
    return { state: 'unknown', why: `HTTP ${status} with a body that is not JSON` };
  }
  if (status !== 200) return { state: 'unknown', why: `HTTP ${status}` };
  const malformed = wellFormedProblem(doc);
  if (malformed) return { state: 'unknown', why: `not a well-formed registry document: ${malformed}` };
  if (!Object.hasOwn(doc.versions, version)) return { state: 'processing', why: `${PACKAGE}@${version} is not listed yet` };
  const integrity = doc.versions[version]?.dist?.integrity;
  if (integrity !== sha512) return { state: 'mismatch', why: `dist.integrity is ${JSON.stringify(integrity)}, the tested tarball is ${sha512}` };
  const tag = distTagFor(version);
  if (doc['dist-tags'][tag] !== version)
    return { state: 'mismatch', why: `dist-tag ${tag} points to ${JSON.stringify(doc['dist-tags'][tag])}, not ${version}` };
  return { state: 'confirmed', why: `${PACKAGE}@${version} is published under ${tag} with the tested integrity` };
}; // prettier-ignore

/**
 * Waits a bounded time for a version to appear (read-only GETs, never a publish). Stops at the first clear
 * answer; "processing" and "unknown" are asked again until the attempts run out. Never retries a publish.
 */
export async function publishedState(version, sha512, { fetchImpl = fetch, attempts = 10, delayMs = 30000, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), timeoutMs = 15000 } = {}) {
  let last = { state: 'unknown', why: 'not asked' };
  for (let i = 0; i < attempts; i++) {
    if (i) await sleep(delayMs);
    try {
      const res = await fetchImpl(registryUrl(), {
        headers: { accept: 'application/json', 'cache-control': 'no-cache' },
        redirect: 'error',
        signal: globalThis.AbortSignal.timeout(timeoutMs),
      });
      last = classifyPublished({ status: res.status, body: await res.text() }, version, sha512);
    } catch (e) {
      last = classifyPublished({ error: e?.name || 'request failed' }, version, sha512);
    }
    if (last.state === 'confirmed' || last.state === 'mismatch') return last;
  }
  return last;
}; // prettier-ignore

/**
 * Checks npm's attestations document for a published version: a SLSA provenance statement and npm's own
 * publish attestation must both be present. Their signatures are verified separately by `npm audit signatures`.
 */
export function checkAttestations({ status, body, error }, version) {
  if (error || status !== 200) return { ok: false, why: error ? `no answer (${error})` : `HTTP ${status}` };
  let doc;
  try {
    doc = JSON.parse(body);
  } catch {
    return { ok: false, why: 'body is not JSON' };
  }
  const list = Array.isArray(doc?.attestations) ? doc.attestations : [];
  const types = new Set(list.map((a) => a?.predicateType));
  if (![...types].some((t) => /^https:\/\/slsa\.dev\/provenance\/v1$/.test(t)))
    return { ok: false, why: `no SLSA provenance attestation for ${PACKAGE}@${version}` };
  if (!types.has('https://github.com/npm/attestation/tree/main/specs/publish/v0.1'))
    return { ok: false, why: `no npm publish attestation for ${PACKAGE}@${version}` };
  return { ok: true, why: `provenance and publish attestations present for ${PACKAGE}@${version}` };
}
export const attestationsUrl = (version) => `${REGISTRY}-/npm/v1/attestations/${npmRegistryPath(PACKAGE)}@${version}`;
