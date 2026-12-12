// Release checks used by .github/workflows/release.yml. Every check fails closed: anything that is
// not a clear, expected answer stops the release. Nothing here retries.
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
  console.error(
    'Usage: release-checks.mjs manifest <package.json> <tag> | licence <LICENSE> <THIRD_PARTY_NOTICES.md> | registry <version>',
  );
  return 2;
}

process.exitCode = await main(process.argv.slice(2));
