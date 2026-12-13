// Writes the verified registry record that the website and README read (scripts/lib/release-info.mjs).
// Read only on npm: one GET of the public registry document. It records "confirmed" only when the version
// is listed, its dist.integrity equals the SHA-512 of the released tarball and the expected dist-tag
// points to it. Any other answer is recorded as it is and the script exits non-zero.
//
//   node scripts/release/registry-record.mjs <version> <sha512-...>
//
// Run it after a release (for 1.0.0: the SHA-512 is in the GitHub Release asset
// dxbmark-icons-1.0.0.tgz.sha512) and commit the record through a normal pull request.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { PACKAGE, registryUrl, classifyPublished, distTagFor } from '../lib/release-checks.mjs';
import { RECORD_PATH } from '../lib/release-info.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const [version, sha512] = process.argv.slice(2);
if (!version || !/^sha512-/.test(sha512 || '')) {
  console.error('usage: registry-record.mjs <version> <sha512-...>');
  process.exit(2);
}
let answer;
try {
  const res = await fetch(registryUrl(), {
    headers: { accept: 'application/json' },
    signal: globalThis.AbortSignal.timeout(15000),
  });
  answer = { status: res.status, body: await res.text() };
} catch (e) {
  answer = { error: String(e) };
}
const verdict = classifyPublished(answer, version, sha512);
let doc = {};
try {
  doc = JSON.parse(answer.body || '{}');
} catch {
  /* recorded as unknown */
}
let tagCommit = null;
try {
  tagCommit = execFileSync('git', ['rev-parse', `v${version}^{commit}`], {
    cwd: ROOT,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  }).trim();
} catch {
  /* tag not fetched locally */
}
const record = {
  package: PACKAGE,
  version,
  tag: `v${version}`,
  tagCommit,
  registry: {
    state: verdict.state,
    why: verdict.why,
    distTag: distTagFor(version),
    latest: doc['dist-tags']?.latest ?? null,
    integrity: verdict.state === 'confirmed' ? sha512 : (doc.versions?.[version]?.dist?.integrity ?? null),
    publishedAt: doc.time?.[version] ?? null,
  },
  checkedAt: new Date().toISOString(),
};
fs.writeFileSync(path.join(ROOT, RECORD_PATH), JSON.stringify(record, null, 2) + '\n');
console.log(`${verdict.state}: ${verdict.why}`);
process.exit(verdict.state === 'confirmed' ? 0 : 1);
