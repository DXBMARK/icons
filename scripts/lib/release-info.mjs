// Release information for the website and README, from one verified record.
//
//   package version      package/package.json (the manifest)
//   publication status   scripts/readme-assets/registry-record.json, written only by
//                        scripts/release/registry-record.mjs after it has read the npm registry and
//                        matched dist.integrity to the released tarball's SHA-512
//   build identity       the git commit the site is built from (GITHUB_SHA or git rev-parse HEAD)
//
// A version is called published only when the record is for exactly the manifest version, was
// confirmed against the tarball's SHA-512 and npm's `latest` dist-tag points to it. Anything else is
// "unknown": the site and README then state the version and claim nothing about npm.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { PACKAGE, SEMVER } from './release-checks.mjs';

export const RECORD_PATH = 'scripts/readme-assets/registry-record.json';

/** Returns { state: 'published' | 'unknown', why, latest?, integrity?, publishedAt?, tag? } for a manifest version. */
export function releaseStatus(record, manifestVersion) {
  const unknown = (why) => ({ state: 'unknown', why });
  if (!record || typeof record !== 'object') return unknown('no registry record');
  if (record.package !== PACKAGE) return unknown(`record is for ${record.package}`);
  if (typeof manifestVersion !== 'string' || !SEMVER.test(manifestVersion)) return unknown('manifest version is not SemVer');
  if (record.version !== manifestVersion) return unknown(`record is for ${record.version}, manifest is ${manifestVersion}`);
  const r = record.registry || {};
  if (r.state !== 'confirmed') return unknown(`registry check was ${r.state}`);
  if (typeof r.integrity !== 'string' || !/^sha512-[A-Za-z0-9+/]{86}==$/.test(r.integrity)) return unknown('no SHA-512 integrity');
  if (r.latest !== manifestVersion) return unknown(`latest was ${r.latest}`);
  return { state: 'published', why: `${PACKAGE}@${manifestVersion} confirmed on npm under latest`, latest: r.latest, integrity: r.integrity, publishedAt: r.publishedAt, tag: record.tag };
}; // prettier-ignore

export function readRecord(root) {
  try {
    return JSON.parse(fs.readFileSync(path.join(root, RECORD_PATH), 'utf8'));
  } catch {
    return null;
  }
}

/** The commit a build comes from. "unknown" outside a git checkout. */
export function buildCommit(root) {
  if (process.env.GITHUB_SHA && /^[0-9a-f]{40}$/.test(process.env.GITHUB_SHA)) return process.env.GITHUB_SHA;
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
  } catch {
    return 'unknown';
  }
}
