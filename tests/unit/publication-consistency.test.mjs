// Publication consistency: the files that reach GitHub, npm and the website must never state a fixed
// version or a publication status, must name the official site, and must agree on the version.
// Offline: files are read as text, nothing contacts a registry.
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '../..');
const read = (p) => readFileSync(path.join(ROOT, p), 'utf8');
const json = (p) => JSON.parse(read(p));

const OFFICIAL = 'https://icons.dxbmark.com/';
const LIVE_BADGE = 'https://img.shields.io/npm/v/@dxbmark/icons?';
const NPM_PAGE = 'https://www.npmjs.com/package/@dxbmark/icons';

// Current documents. CHANGELOG files and release notes are history and keep what was true at the time.
const CURRENT = [
  'README.md',
  'README.template.md',
  'package/README.md',
  'SUPPORT.md',
  'ROADMAP.md',
  'docs/known-limitations.md',
];

// Wording that states a publication status, which only the registry may answer.
const CLAIMS = [
  /not\s+on\s+npm/i,
  /not\s+yet\s+on\s+npm/i,
  /not\s+yet\s+published/i,
  /coming\s+soon\s+to\s+npm/i,
  /_\(not_on_npm\)/i,
  /img\.shields\.io\/badge\/version-/i,
];

describe('publication consistency of current documents', () => {
  it.each(CURRENT.filter((f) => existsSync(path.join(ROOT, f))))('%s states no publication status', (file) => {
    const text = read(file);
    for (const re of CLAIMS) expect(text, `${file} matches ${re}`).not.toMatch(re);
  });

  it.each(['README.md', 'package/README.md'])('%s shows the live npm badge, linked to the npm page', (file) => {
    const text = read(file);
    expect(text).toContain(LIVE_BADGE);
    // Plain substring check: the link and the badge must appear exactly as written, with no pattern matching.
    expect(text).toContain(`<a href="${NPM_PAGE}"><img alt="npm version" src="${LIVE_BADGE}`);
  });

  it.each(['README.md', 'package/README.md', 'SUPPORT.md'])(
    '%s links the official site, not the github.io address',
    (file) => {
      const text = read(file);
      expect(text).not.toContain('dxbmark.github.io/icons');
    },
  );

  it('the README builder always writes the live badge once the package is on npm', () => {
    const src = read('scripts/readme-assets/build-readme.mjs');
    expect(src).toContain(LIVE_BADGE);
    expect(src).not.toMatch(/not_on_npm|not yet on npm/i);
  });
});

describe('website release information', () => {
  const page = read('website/index.html');

  it('describes the release only by the version it was built from', () => {
    expect(page).not.toMatch(/Initial stable release|First stable release/i);
    expect(page).toContain('<strong>Release notes</strong><span>Version {{version}}</span>');
  });

  it('links every release note to the tag of the version it was built from', () => {
    const links = page.match(/https:\/\/github\.com\/DXBMARK\/icons\/releases\/tag\/[^"]+/g) ?? [];
    expect(links.length).toBeGreaterThan(0);
    for (const l of links) expect(l).toBe('https://github.com/DXBMARK/icons/releases/tag/v{{version}}');
  });
});

describe('package metadata', () => {
  const pkg = json('package/package.json');

  it('names the official site, repository and issue tracker', () => {
    expect(pkg.name).toBe('@dxbmark/icons');
    expect(pkg.homepage).toBe(OFFICIAL);
    expect(pkg.repository).toEqual({ type: 'git', url: 'git+https://github.com/DXBMARK/icons.git' });
    expect(pkg.bugs.url).toBe('https://github.com/DXBMARK/icons/issues');
  });

  it('has no runtime dependencies', () => {
    expect(pkg.dependencies ?? {}).toEqual({});
    expect(pkg.optionalDependencies ?? {}).toEqual({});
    expect(pkg.bundledDependencies ?? pkg.bundleDependencies ?? []).toEqual([]);
  });

  it('is public', () => {
    expect(pkg.private).toBeUndefined();
  });

  it('uses one version in the manifests, the lockfile, the provenance file and both changelogs', () => {
    const v = pkg.version;
    expect(v).toMatch(/^\d+\.\d+\.\d+$/);
    expect(json('package.json').version).toBe(v);
    const lock = json('package-lock.json');
    expect(lock.version).toBe(v);
    expect(lock.packages[''].version).toBe(v);
    expect(json('package/PROVENANCE.json').package).toBe(v);
    for (const f of ['CHANGELOG.md', 'package/CHANGELOG.md']) {
      const first = read(f).match(/^## (\S+)/m);
      expect(first && first[1], `${f} starts with the current version`).toBe(v);
    }
  });

  it('keeps the site address in the release facts on the official site', () => {
    expect(json('scripts/readme-assets/release-facts.json').siteUrl).toBe(OFFICIAL);
  });
});

describe('release workflow publishes only with OIDC', () => {
  const release = read('.github/workflows/release.yml');

  it('binds the publish job to the npm-release environment with an OIDC token and no registry token', () => {
    expect(release).toMatch(/environment: npm-release/);
    expect(release).toMatch(/id-token: write/);
    expect(release).not.toMatch(/secrets\.NPM_TOKEN|secrets\.NODE_AUTH_TOKEN/);
    expect(release).toMatch(/NODE_AUTH_TOKEN is set\. This job publishes only with OIDC\./);
  });

  it('checks provenance and registry signatures after publishing', () => {
    expect(release).toMatch(/npm audit signatures/);
    expect(release).toMatch(/release-checks\.mjs" attestations/);
  });
});
