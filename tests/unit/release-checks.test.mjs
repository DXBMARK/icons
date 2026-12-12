// Negative-path tests for the release checks: every unclear registry answer must stop the release.
import { describe, it, expect } from 'vitest';
import http from 'node:http';
import { checkManifest, classify, registryState, EXIT } from '../../scripts/lib/release-checks.mjs';

const good = {
  name: '@dxbmark/icons',
  version: '1.0.0',
  repository: { type: 'git', url: 'git+https://github.com/DXBMARK/icons.git' },
};
const doc = (versions) => JSON.stringify({ name: '@dxbmark/icons', versions });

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
    expect(classify({ status: 200, body: doc({ '0.0.0-stage': {} }) }, '1.0.0').state).toBe('absent');
    expect(classify({ status: 200, body: doc({ '1.0.0': {} }) }, '1.0.0').state).toBe('published');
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
