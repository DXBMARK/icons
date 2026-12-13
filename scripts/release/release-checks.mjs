// Release checks used by .github/workflows/release.yml. Every check fails closed: anything that is
// not a clear, expected answer stops the release. Nothing here retries.
//
//   node scripts/release/release-checks.mjs manifest <package.json> <tag>
//   node scripts/release/release-checks.mjs licence <LICENSE> <THIRD_PARTY_NOTICES.md>
//   node scripts/release/release-checks.mjs registry <version>
//   node scripts/release/release-checks.mjs mode <NPM_RELEASE_MODE> <registry state>   prints bootstrap|stage|direct
//   node scripts/release/release-checks.mjs dist-tag <version>                          prints latest or next
//   node scripts/release/release-checks.mjs published <version> <sha512>                read only, bounded wait
//   node scripts/release/release-checks.mjs attestations <version>                      read only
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
import { readFileSync } from 'node:fs';
import {
  checkManifest,
  checkLicence,
  registryState,
  EXIT,
  PACKAGE,
  REPOSITORY,
  REGISTRY,
  SEMVER,
  decideMode,
  distTagFor,
  publishedState,
  PUBLISHED_EXIT,
  checkAttestations,
  attestationsUrl,
} from '../lib/release-checks.mjs';

const read = (file) => {
  try {
    return readFileSync(file, 'utf8');
  } catch {
    return null;
  }
};

async function main(argv) {
  const [cmd, a, b] = argv;
  if (cmd === 'manifest') {
    let manifest;
    try {
      manifest = JSON.parse(readFileSync(a, 'utf8'));
    } catch {
      manifest = null;
    }
    const problems = checkManifest(manifest, b);
    if (problems.length) {
      for (const p of problems) console.error(`Release check failed: ${p}`);
      return 1;
    }
    console.log(`Manifest checked: ${PACKAGE}@${manifest.version}, tag ${b}, public, repository ${REPOSITORY}`);
    return 0;
  }
  if (cmd === 'licence') {
    const problems = checkLicence(a && read(a), b && read(b));
    if (problems.length) {
      for (const p of problems) console.error(`Release check failed: ${p}`);
      return 1;
    }
    console.log('Licence checked: MIT, DXBMARK LLC copyright, Tabler Icons notice present');
    return 0;
  }
  if (cmd === 'registry') {
    if (!a || !SEMVER.test(a)) {
      console.error('Usage: release-checks.mjs registry <version>');
      return EXIT.unknown;
    }
    const { state, why } = await registryState(a);
    console.log(state);
    console.error(`Registry ${REGISTRY}: ${why}`);
    return EXIT[state];
  }
  if (cmd === 'mode') {
    const r = decideMode(a, b);
    if (r.error) {
      console.error(`Release check failed: ${r.error}`);
      return 1;
    }
    console.log(r.mode);
    return 0;
  }
  if (cmd === 'dist-tag') {
    try {
      console.log(distTagFor(a));
      return 0;
    } catch (e) {
      console.error(`Release check failed: ${e.message}`);
      return 1;
    }
  }
  if (cmd === 'published') {
    if (!a || !SEMVER.test(a) || !/^sha512-[A-Za-z0-9+/]+=*$/.test(String(b))) {
      console.error('Usage: release-checks.mjs published <version> <sha512-...>');
      return PUBLISHED_EXIT.unknown;
    }
    const { state, why } = await publishedState(a, b);
    console.log(state);
    console.error(`Registry ${REGISTRY}: ${why}`);
    return PUBLISHED_EXIT[state];
  }
  if (cmd === 'attestations') {
    if (!a || !SEMVER.test(a)) {
      console.error('Usage: release-checks.mjs attestations <version>');
      return 1;
    }
    let answer;
    try {
      const res = await fetch(attestationsUrl(a), { redirect: 'error', signal: globalThis.AbortSignal.timeout(15000) });
      answer = { status: res.status, body: await res.text() };
    } catch (e) {
      answer = { error: e?.name || 'request failed' };
    }
    const { ok, why } = checkAttestations(answer, a);
    (ok ? console.log : console.error)(why);
    return ok ? 0 : 1;
  }
  console.error(
    'Usage: release-checks.mjs manifest <package.json> <tag> | licence <LICENSE> <THIRD_PARTY_NOTICES.md> | registry <version> | mode <value> <state> | dist-tag <version> | published <version> <sha512> | attestations <version>',
  );
  return 2;
}

process.exitCode = await main(process.argv.slice(2));
