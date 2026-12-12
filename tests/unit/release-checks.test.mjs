// Negative-path tests for the release checks: every unclear registry answer must stop the release.
import { describe, it, expect } from 'vitest';
import http from 'node:http';
import { readFileSync } from 'node:fs';
import semver from 'semver';
import {
  checkManifest,
  checkLicence,
  classify,
  registryState,
  EXIT,
  SEMVER,
  APPROVED_LICENCE_SHA256,
} from '../../scripts/lib/release-checks.mjs';
import { createHash } from 'node:crypto';

const good = {
  name: '@dxbmark/icons',
  version: '1.0.0',
  repository: { type: 'git', url: 'git+https://github.com/DXBMARK/icons.git' },
};
// A well-formed package document: every version entry names the package and its own version, and
// "latest" points to a listed version.
const entry = (v) => ({ name: '@dxbmark/icons', version: v });
const doc = (list, latest = list[list.length - 1]) =>
  JSON.stringify({
    name: '@dxbmark/icons',
    versions: Object.fromEntries(list.map((v) => [v, entry(v)])),
    'dist-tags': { latest },
  });

describe('manifest checks', () => {
  it('accepts the expected public manifest and its tag', () => {
    expect(checkManifest(good, 'v1.0.0')).toEqual([]);
    expect(checkManifest({ ...good, publishConfig: { access: 'public' } }, 'v1.0.0')).toEqual([]);
  });
  it('refuses a private package, another name, repository, registry or access', () => {
    expect(checkManifest({ ...good, private: true }, 'v1.0.0').join()).toMatch(/private/);
    expect(checkManifest({ ...good, name: '@dxbmark/icon' }, 'v1.0.0').join()).toMatch(/name/);
    expect(checkManifest({ ...good, repository: 'https://github.com/other/icons' }, 'v1.0.0').join()).toMatch(
      /repository/,
    );
    expect(checkManifest({ ...good, publishConfig: { access: 'restricted' } }, 'v1.0.0').join()).toMatch(/access/);
    expect(
      checkManifest({ ...good, publishConfig: { registry: 'https://npm.example.com/' } }, 'v1.0.0').join(),
    ).toMatch(/registry/);
  });
  it('refuses a tag that does not match the version', () => {
    expect(checkManifest(good, 'v1.0.1').join()).toMatch(/tag/);
    expect(checkManifest(good, '1.0.0').join()).toMatch(/tag/);
    expect(checkManifest({ ...good, version: '1.0' }, 'v1.0').join()).toMatch(/version/);
    expect(checkManifest(null, 'v1.0.0')).toHaveLength(1);
  });
});

describe('registry answers fail closed', () => {
  it('reads a clear answer', () => {
    expect(classify({ status: 200, body: doc(['0.0.0-stage']) }, '1.0.0').state).toBe('absent');
    expect(classify({ status: 200, body: doc(['1.0.0-rc.2', '1.0.0']) }, '1.0.0').state).toBe('published');
    expect(classify({ status: 404, body: '{"error":"Not found"}' }, '1.0.0').state).toBe('package-missing');
  });
  it('treats every other answer as unknown', () => {
    const unknown = [
      { status: 429, body: '{"error":"Too many requests"}' },
      { status: 401, body: '{"error":"Unauthorized"}' },
      { status: 403, body: '{"error":"Forbidden"}' },
      { status: 500, body: '' },
      { status: 503, body: '<html>Service Unavailable</html>' },
      { status: 404, body: '<html>Not Found</html>' },
      { status: 404, body: '{"error":"version not found"}' },
      { status: 200, body: 'not json' },
      { status: 200, body: JSON.stringify({ name: '@dxbmark/other', versions: {} }) },
      { status: 200, body: JSON.stringify({ name: '@dxbmark/icons' }) },
      { status: 200, body: JSON.stringify({ name: '@dxbmark/icons', versions: [], 'dist-tags': {} }) },
      { status: 200, body: JSON.stringify({ name: '@dxbmark/icons', versions: ['1.0.1'], 'dist-tags': {} }) },
      { status: 200, body: JSON.stringify({ name: '@dxbmark/icons', versions: null, 'dist-tags': {} }) },
      { status: 200, body: JSON.stringify({ name: '@dxbmark/icons', versions: {} }) },
      { status: 200, body: JSON.stringify({ name: '@dxbmark/icons', versions: {}, 'dist-tags': [] }) },
      { status: 200, body: JSON.stringify([{ name: '@dxbmark/icons', versions: {}, 'dist-tags': {} }]) },
      { status: 200, body: 'null' },
      { status: 404, body: JSON.stringify([{ error: 'Not found' }]) },
      { error: 'TimeoutError' },
      { error: 'TypeError' },
    ];
    for (const answer of unknown) expect(classify(answer, '1.0.0').state, JSON.stringify(answer)).toBe('unknown');
  });
  it('maps states to distinct exit codes, success only for "absent"', () => {
    expect(EXIT.absent).toBe(0);
    expect(new Set(Object.values(EXIT)).size).toBe(4);
  });
});

describe('registry request', () => {
  it('asks the official registry once, with no retry', async () => {
    const calls = [];
    const fetchImpl = async (url, init) => {
      calls.push([url, init.redirect]);
      return { status: 429, text: async () => '{"error":"Too many requests"}' };
    };
    expect((await registryState('1.0.0', { fetchImpl })).state).toBe('unknown');
    expect(calls).toEqual([['https://registry.npmjs.org/@dxbmark%2Ficons', 'error']]);
  });
  it('turns a network failure or a timeout into "unknown"', async () => {
    const refused = async () => {
      throw new TypeError('fetch failed');
    };
    expect((await registryState('1.0.0', { fetchImpl: refused })).state).toBe('unknown');
    const server = http.createServer(() => {}).listen(0);
    const { port } = server.address();
    const slow = (_url, init) => fetch(`http://127.0.0.1:${port}/`, init);
    try {
      expect((await registryState('1.0.0', { fetchImpl: slow, timeoutMs: 200 })).state).toBe('unknown');
    } finally {
      server.closeAllConnections();
      server.close();
    }
  });
});

describe('version format (SemVer 2.0.0)', () => {
  const valid = ['1.0.0', '1.0.0-rc.2', '1.0.0-0', '1.0.0-alpha.0', '1.0.0-x-y', '10.20.30', '1.0.0-rc.1a'];
  const invalid = [
    '1.0.0-.',
    '1.0.0-01',
    '1.0.0-rc..1',
    '1.0.0-rc.01',
    '1.0.0-',
    '01.0.0',
    '1.0',
    'v1.0.0',
    '1.0.0+build',
  ];
  it('accepts valid release versions and agrees with the semver package', () => {
    for (const v of valid) {
      expect(SEMVER.test(v), v).toBe(true);
      expect(semver.valid(v), v).toBe(v);
    }
  });
  it('refuses empty, leading-zero and malformed identifiers', () => {
    for (const v of invalid) {
      expect(SEMVER.test(v), v).toBe(false);
      expect(checkManifest({ ...good, version: v }, `v${v}`).join(), v).toMatch(/version/);
    }
  });
});

describe('licence checks fail closed', () => {
  const licence = readFileSync(new URL('../../LICENSE', import.meta.url), 'utf8');
  const notices = readFileSync(new URL('../../package/THIRD_PARTY_NOTICES.md', import.meta.url), 'utf8');
  it('accepts the repository LICENSE and the shipped notices', () => {
    expect(checkLicence(licence, notices)).toEqual([]);
  });
  it('refuses a missing, empty, draft or wrong licence and missing notices', () => {
    expect(checkLicence(null, notices).join()).toMatch(/missing/);
    expect(checkLicence('   ', notices).join()).toMatch(/missing/);
    expect(checkLicence(`DRAFT\n${licence}`, notices).join()).toMatch(/MIT License|draft/);
    expect(checkLicence(`${licence}\nDRAFT wording`, notices).join()).toMatch(/draft/);
    expect(checkLicence(licence.replace('DXBMARK LLC', 'Someone'), notices).join()).toMatch(/copyright/);
    expect(checkLicence('Apache License 2.0', notices).length).toBeGreaterThan(0);
    expect(checkLicence(licence, null).join()).toMatch(/THIRD_PARTY/);
    expect(checkLicence(licence, 'No upstream notice here').join()).toMatch(/Tabler/);
  });
});

describe('regression: edge cases from the independent review', () => {
  it('refuses a 404 whose error field is not exactly the string "Not found"', () => {
    const bodies = [
      '{"error":["Not found"]}',
      '{"error":{"message":"Not found"}}',
      '{"error":"not found"}',
      '{"error":"Not found "}',
      '{"error":null}',
      '{}',
      '{"error":"Not found","versions":{}}',
    ];
    for (const body of bodies) expect(classify({ status: 404, body }, '1.0.0').state, body).toBe('unknown');
  });
  it('refuses an HTTP 200 document with empty or inconsistent versions and dist-tags', () => {
    const icons = '@dxbmark/icons';
    const bad = [
      { name: icons, versions: {}, 'dist-tags': {} },
      { name: icons, versions: {}, 'dist-tags': { latest: '1.0.0' } },
      { name: icons, versions: { '0.9.0': entry('0.9.0') }, 'dist-tags': {} },
      { name: icons, versions: { '0.9.0': entry('0.9.0') }, 'dist-tags': { next: '0.9.0' } },
      { name: icons, versions: { '0.9.0': entry('0.9.0') }, 'dist-tags': { latest: '0.8.0' } },
      { name: icons, versions: { '0.9.0': entry('0.9.0') }, 'dist-tags': { latest: ['0.9.0'] } },
      { name: icons, versions: { '0.9.0': {} }, 'dist-tags': { latest: '0.9.0' } },
      { name: icons, versions: { '0.9.0': entry('0.8.0') }, 'dist-tags': { latest: '0.9.0' } },
      { name: icons, versions: { '0.9.0': { name: '@other/x', version: '0.9.0' } }, 'dist-tags': { latest: '0.9.0' } },
      { name: icons, versions: { '0.9.0': [] }, 'dist-tags': { latest: '0.9.0' } },
      { name: icons, versions: { 'not-a-version': entry('not-a-version') }, 'dist-tags': { latest: 'not-a-version' } },
    ];
    for (const d of bad)
      expect(classify({ status: 200, body: JSON.stringify(d) }, '1.0.0').state, JSON.stringify(d)).toBe('unknown');
  });
  it('still reads a consistent document correctly', () => {
    expect(classify({ status: 200, body: doc(['0.9.0']) }, '1.0.0').state).toBe('absent');
    expect(classify({ status: 200, body: doc(['0.9.0', '1.0.0'], '0.9.0') }, '1.0.0').state).toBe('published');
  });
  it('refuses a truncated licence or incomplete notices', () => {
    const licence = readFileSync(new URL('../../package/LICENSE', import.meta.url), 'utf8');
    const notices = readFileSync(new URL('../../package/THIRD_PARTY_NOTICES.md', import.meta.url), 'utf8');
    expect(checkLicence(licence, notices)).toEqual([]);
    const cut = licence.slice(0, licence.indexOf('THE SOFTWARE IS PROVIDED'));
    expect(checkLicence(cut, notices).join()).toMatch(/LICENSE is not the approved text/);
    expect(checkLicence(licence.slice(0, -40), notices).join()).toMatch(/LICENSE is not the approved text/);
    expect(checkLicence(licence.replace('What this licence does not cover', ''), notices).join()).toMatch(/approved/);
    const noBrand = notices.slice(0, notices.indexOf('## Brand icons'));
    expect(checkLicence(licence, noBrand).join()).toMatch(/THIRD_PARTY_NOTICES.md is not the approved text/);
    const noWarranty = notices.replace(/THE SOFTWARE IS PROVIDED[\s\S]*?SOFTWARE\.\n/, '');
    expect(noWarranty).not.toBe(notices);
    expect(checkLicence(licence, noWarranty).join()).toMatch(/THIRD_PARTY_NOTICES.md is not the approved text/);
    expect(checkLicence(`${licence}\n`, notices).join()).toMatch(/approved/);
  });
  it('pins the hashes of the files actually shipped in package/', () => {
    for (const [file, hash] of Object.entries(APPROVED_LICENCE_SHA256)) {
      const bytes = readFileSync(new URL(`../../package/${file}`, import.meta.url));
      expect(createHash('sha256').update(bytes).digest('hex'), file).toBe(hash);
    }
    const root = readFileSync(new URL('../../LICENSE', import.meta.url));
    expect(createHash('sha256').update(root).digest('hex')).toBe(APPROVED_LICENCE_SHA256.LICENSE);
  });
  it('carries the upstream Tabler MIT text unchanged in the notices', () => {
    const notices = readFileSync(new URL('../../package/THIRD_PARTY_NOTICES.md', import.meta.url), 'utf8');
    const upstream = readFileSync(new URL('../../node_modules/@tabler/icons/LICENSE', import.meta.url), 'utf8');
    expect(notices).toContain(upstream.trim());
  });
});
