// Regression tests for direct npm publishing (NPM_RELEASE_MODE=direct). Everything here is offline: registry
// answers are mocked, the workflow is read as text, and the tarball checks run on a local fixture. No test
// contacts an npm write endpoint.
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, mkdtempSync, mkdirSync, writeFileSync, copyFileSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import path from 'node:path';
import {
  decideMode,
  distTagFor,
  classifyPublished,
  publishedState,
  PUBLISHED_EXIT,
  checkAttestations,
  attestationsUrl,
  EXIT,
} from '../../scripts/lib/release-checks.mjs';

const ROOT = path.resolve(import.meta.dirname, '../..');
const WF = path.join(ROOT, '.github/workflows');
// Comment lines are left out, so the checks look only at what runs.
const code = (t) =>
  t
    .split('\n')
    .filter((l) => !/^\s*#/.test(l))
    .join('\n');
const release = code(readFileSync(path.join(WF, 'release.yml'), 'utf8'));

// The text of one job in a workflow: from "  <name>:" to the next job.
function job(yml, name) {
  const lines = yml.split('\n');
  const start = lines.findIndex((l) => l === `  ${name}:`);
  if (start < 0) throw new Error(`no job ${name}`);
  let end = lines.findIndex((l, i) => i > start && /^ {2}[a-z][a-z0-9-]*:$/.test(l));
  if (end < 0) end = lines.length;
  return lines.slice(start, end).join('\n');
}
// The run script of the step with this name inside a job.
function stepScript(text, name) {
  const lines = text.split('\n');
  const i = lines.findIndex((l) => l.includes(`- name: ${name}`));
  if (i < 0) throw new Error(`no step ${name}`);
  const run = lines.findIndex((l, k) => k > i && /^\s+run: \|$/.test(l));
  const indent = lines[run + 1].match(/^\s*/)[0].length;
  const out = [];
  for (let k = run + 1; k < lines.length && (lines[k].trim() === '' || lines[k].match(/^\s*/)[0].length >= indent); k++)
    out.push(lines[k].slice(indent));
  return out.join('\n');
}
const doc = (versions, tags, integrity = {}) =>
  JSON.stringify({
    name: '@dxbmark/icons',
    versions: Object.fromEntries(
      versions.map((v) => [v, { name: '@dxbmark/icons', version: v, dist: { integrity: integrity[v] } }]),
    ),
    'dist-tags': tags,
  });

describe('release modes', () => {
  it('bootstrap is the default and never needs the registry', () => {
    for (const raw of [undefined, null, '', 'bootstrap'])
      expect(decideMode(raw, 'unknown')).toEqual({ mode: 'bootstrap' });
  });
  it('stage and direct need a clear "absent" from the registry', () => {
    expect(decideMode('stage', 'absent')).toEqual({ mode: 'stage' });
    expect(decideMode('direct', 'absent')).toEqual({ mode: 'direct' });
    for (const state of ['published', 'unknown', 'package-missing', '', undefined])
      for (const m of ['stage', 'direct']) expect(decideMode(m, state).error, `${m} ${state}`).toBeTruthy();
  });
  it('unknown modes are rejected, case and spacing included', () => {
    for (const raw of ['Direct', 'DIRECT', ' direct', 'direct ', 'publish', 'stage,direct', 'true', '1'])
      expect(decideMode(raw, 'absent').error, raw).toMatch(/must be one of/);
  });
  it('an existing version is rejected before any mode can send it', () => {
    expect(EXIT.published).not.toBe(EXIT.absent);
    expect(decideMode('direct', 'published').error).toBeTruthy();
  });
});

describe('dist-tags', () => {
  it('stable versions go to latest and pre-releases to next', () => {
    expect(distTagFor('1.1.0')).toBe('latest');
    expect(distTagFor('2.0.0')).toBe('latest');
    expect(distTagFor('1.1.0-rc.1')).toBe('next');
    expect(distTagFor('1.1.0-beta')).toBe('next');
  });
  it('refuses anything that is not a release version', () => {
    for (const v of ['', 'v1.0.0', '1.0', '01.0.0', 'latest', undefined]) expect(() => distTagFor(v)).toThrow();
  });
});

describe('the workflow sends nothing to npm unless the owner chose it', () => {
  const publish = job(release, 'publish');
  const stage = job(release, 'stage');
  const verify = job(release, 'verify-publication');
  it('runs only on v* tags, never on branches, pull requests or by hand', () => {
    const on = release.slice(release.indexOf('\non:'), release.indexOf('\npermissions:'));
    expect(on).toContain('tags: ["v*"]');
    expect(on).not.toMatch(/branches|pull_request|workflow_dispatch|workflow_call|schedule/);
  });
  it('bootstrap cannot publish: the publish job runs only in direct mode', () => {
    expect(publish).toMatch(/needs\.package\.outputs\.mode == 'direct'/);
    expect(stage).toMatch(/needs\.package\.outputs\.mode == 'stage'/);
  });
  it('stage mode cannot publish directly', () => {
    expect(stage).toContain('npm stage publish');
    expect(stage).not.toMatch(/npm publish\b/);
  });
  it('direct mode waits for the owner: protected npm-release environment, GitHub-hosted runner', () => {
    expect(publish).toMatch(/\n {4}environment: npm-release\n/);
    expect(publish).toMatch(/runs-on: ubuntu-24\.04/);
  });
  it('only the publish and stage jobs can get an OIDC credential, and only in release.yml', () => {
    for (const name of ['package', 'verify-publication']) expect(job(release, name)).not.toContain('id-token');
    expect(publish).toMatch(/permissions:\n {6}contents: read\n {6}id-token: write\n/);
    expect(release).toMatch(/^permissions:\n {2}contents: read\n/m);
    for (const f of readdirSync(WF).filter((x) => x !== 'release.yml')) {
      const text = code(readFileSync(path.join(WF, f), 'utf8'));
      expect(text, f).not.toMatch(/npm (stage )?publish|npm-release|npm dist-tag|NPM_RELEASE_MODE/);
    }
  });
  it('rejects other repositories and non-release tags', () => {
    expect(publish).toContain("github.repository == 'DXBMARK/icons'");
    expect(publish).toContain("startsWith(github.ref, 'refs/tags/v')");
    expect(publish).toContain('refs/tags/v[0-9]*');
    expect(publish).toContain('git merge-base --is-ancestor "$GITHUB_SHA" refs/remotes/origin/main');
  });
  it('publishes once, with no token, no retry and no rebuild', () => {
    expect(release.match(/npm publish\b/g)).toHaveLength(1);
    expect(publish).toMatch(/npm publish "\.\/release\/\$TGZ" \\\n\s+--access public \\\n\s+--tag "\$TAG" \\\n\s+--ignore-scripts \\\n\s+--registry https:\/\/registry\.npmjs\.org\//);
    expect(release).not.toMatch(/secrets\.|^\s+(NPM_TOKEN|NODE_AUTH_TOKEN):|continue-on-error|--provenance|provenance: false/m);
    expect(publish).not.toMatch(/registry-url|npm (ci|install)\b(?! -g npm@)|npm pack|npm run|for \w+ in|\buntil\b|while |retry@|max[_-]attempts/);
    expect(publish).toContain('npm install -g npm@11.21.3 --ignore-scripts');
    expect(publish).toMatch(/Make sure no npm token is configured/);
  }); // prettier-ignore
  it('asks the registry again immediately before publishing and needs a clear "absent"', () => {
    const lines = publish.split('\n');
    const ask = lines.findIndex((l) =>
      l.includes('Ask the official npm registry again, immediately before publishing'),
    );
    const pub = lines.findIndex((l) => l.includes('Publish the tested tarball (one attempt)'));
    expect(ask).toBeGreaterThan(0);
    expect(pub).toBeGreaterThan(ask);
    expect(lines.slice(ask, pub).join('\n')).toContain('test "$CODE:$STATE" = "0:absent"');
  });
  it('checks what npm serves without any credential', () => {
    expect(verify).toMatch(/permissions:\n {6}contents: read\n/);
    expect(verify).not.toMatch(/environment:|id-token|npm publish|npm dist-tag/);
    expect(verify).toContain('npm audit signatures');
    expect(verify).toContain('--ignore-scripts');
  });
  it('website deployment cannot publish to npm', () => {
    const pages = code(readFileSync(path.join(WF, 'pages.yml'), 'utf8'));
    expect(pages).not.toMatch(/npm (stage )?publish|npm-release/);
    expect(pages).toContain('environment:');
  });
});

describe('the tested tarball must match before anything is published', () => {
  // Runs the workflow's own verification script on a local fixture tarball.
  const script = stepScript(job(release, 'publish'), 'Verify the tested tarball bytes, manifest and licence again');
  function fixture(version = '9.9.9') {
    const dir = mkdtempSync(path.join(tmpdir(), 'dx-release-'));
    const pkg = path.join(dir, 'build/package');
    mkdirSync(pkg, { recursive: true });
    writeFileSync(
      path.join(pkg, 'package.json'),
      JSON.stringify({ name: '@dxbmark/icons', version, repository: { type: 'git', url: 'git+https://github.com/DXBMARK/icons.git' } }),
    );
    copyFileSync(path.join(ROOT, 'package/LICENSE'), path.join(pkg, 'LICENSE'));
    copyFileSync(path.join(ROOT, 'package/THIRD_PARTY_NOTICES.md'), path.join(pkg, 'THIRD_PARTY_NOTICES.md'));
    mkdirSync(path.join(dir, 'work/release'), { recursive: true });
    mkdirSync(path.join(dir, 'work/scripts'), { recursive: true });
    execFileSync('cp', ['-r', path.join(ROOT, 'scripts/release'), path.join(ROOT, 'scripts/lib'), path.join(dir, 'work/scripts/')]);
    const tgz = `dxbmark-icons-${version}.tgz`;
    execFileSync('tar', ['-czf', path.join(dir, 'work/release', tgz), '-C', path.join(dir, 'build'), 'package']);
    const bytes = readFileSync(path.join(dir, 'work/release', tgz));
    const sha256 = createHash('sha256').update(bytes).digest('hex');
    const sha512 = 'sha512-' + createHash('sha512').update(bytes).digest('base64');
    writeFileSync(path.join(dir, 'work/release', tgz + '.sha256'), `${sha256}  ${tgz}\n`);
    return { dir: path.join(dir, 'work'), tgz, sha256, sha512, version };
  } // prettier-ignore
  const run = (f, env) =>
    spawnSync('bash', ['-e', '-c', script], {
      cwd: f.dir,
      env: { PATH: process.env.PATH, RUNNER_TEMP: f.dir, TGZ: f.tgz, SHA256: f.sha256, SHA512: f.sha512, VERSION: f.version, GITHUB_REF_NAME: `v${f.version}`, ...env },
      encoding: 'utf8',
    }); // prettier-ignore
  it('passes for the exact tested bytes, manifest, version, tag and licence', () => {
    const f = fixture();
    const r = run(f, {});
    expect(r.status, r.stderr + r.stdout).toBe(0);
  });
  it('stops on a different SHA-256 or SHA-512', () => {
    const f = fixture();
    expect(run(f, { SHA256: '0'.repeat(64) }).status).not.toBe(0);
    expect(run(f, { SHA512: 'sha512-' + 'A'.repeat(86) + '==' }).status).not.toBe(0);
  });
  it('stops on a tag or version that does not match the tarball', () => {
    const f = fixture();
    expect(run(f, { GITHUB_REF_NAME: 'v9.9.8' }).status).not.toBe(0);
    expect(run(f, { VERSION: '9.9.8' }).status).not.toBe(0);
  });
});

describe('after publication: confirmed, processing, mismatch or unknown (read only)', () => {
  const V = '1.1.0';
  const I = 'sha512-' + 'B'.repeat(86) + '==';
  const ok = { status: 200, body: doc(['1.0.0', V], { latest: V }, { [V]: I }) };
  it('confirms only the tested integrity under the right dist-tag', () => {
    expect(classifyPublished(ok, V, I).state).toBe('confirmed');
    expect(classifyPublished({ status: 200, body: doc(['1.0.0', V], { latest: '1.0.0' }, { [V]: I }) }, V, I).state).toBe('mismatch');
    expect(classifyPublished({ status: 200, body: doc(['1.0.0', V], { latest: V }, { [V]: 'sha512-other' }) }, V, I).state).toBe('mismatch');
    expect(classifyPublished({ status: 200, body: doc(['1.0.0'], { latest: '1.0.0' }) }, V, I).state).toBe('processing');
  }); // prettier-ignore
  it('a pre-release must be under next', () => {
    const P = '1.1.0-rc.1';
    expect(classifyPublished({ status: 200, body: doc(['1.0.0', P], { latest: '1.0.0', next: P }, { [P]: I }) }, P, I).state).toBe('confirmed');
    expect(classifyPublished({ status: 200, body: doc(['1.0.0', P], { latest: P }, { [P]: I }) }, P, I).state).toBe('mismatch');
  }); // prettier-ignore
  it('anything unclear is unknown, never confirmed', () => {
    for (const a of [{ error: 'TimeoutError' }, { status: 429, body: '{}' }, { status: 503, body: 'x' }, { status: 200, body: 'not json' }, { status: 200, body: '[]' }])
      expect(classifyPublished(a, V, I).state).toBe('unknown');
  }); // prettier-ignore
  it('waits a bounded number of read-only requests and never publishes', async () => {
    const calls = [];
    const fetchImpl = async (url, init) => {
      calls.push([url, init?.method || 'GET']);
      return { status: 200, text: async () => doc(['1.0.0'], { latest: '1.0.0' }) };
    };
    const r = await publishedState(V, I, { fetchImpl, attempts: 4, delayMs: 0, sleep: async () => {} });
    expect(r.state).toBe('processing');
    expect(calls).toHaveLength(4);
    expect(calls.every(([u, m]) => m === 'GET' && u === 'https://registry.npmjs.org/@dxbmark%2Ficons')).toBe(true);
    expect(PUBLISHED_EXIT.processing).not.toBe(PUBLISHED_EXIT.confirmed);
  });
  it('stops at the first clear answer', async () => {
    let n = 0;
    const fetchImpl = async () => (n++, { status: 200, text: async () => ok.body });
    expect((await publishedState(V, I, { fetchImpl, attempts: 5, delayMs: 0, sleep: async () => {} })).state).toBe(
      'confirmed',
    );
    expect(n).toBe(1);
  });
  it('needs both a SLSA provenance and an npm publish attestation', () => {
    const att = (types) => ({ status: 200, body: JSON.stringify({ attestations: types.map((predicateType) => ({ predicateType })) }) });
    const both = ['https://github.com/npm/attestation/tree/main/specs/publish/v0.1', 'https://slsa.dev/provenance/v1'];
    expect(checkAttestations(att(both), V).ok).toBe(true);
    expect(checkAttestations(att([both[0]]), V).ok).toBe(false);
    expect(checkAttestations(att([both[1]]), V).ok).toBe(false);
    expect(checkAttestations({ status: 404, body: '{}' }, V).ok).toBe(false);
    expect(checkAttestations({ error: 'TimeoutError' }, V).ok).toBe(false);
    expect(attestationsUrl(V)).toBe('https://registry.npmjs.org/-/npm/v1/attestations/@dxbmark%2Ficons@1.1.0');
  }); // prettier-ignore
});
