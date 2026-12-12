// Regression tests for the pre-launch CodeQL findings (alerts 1, 2, 3 and 4 of run 48945890228).
import { describe, it, expect } from 'vitest';
import { parseNpmName, npmRegistryPath, npmPurl, replaceOnce } from '../../scripts/lib/encoding.mjs';
import { registryUrl } from '../../scripts/lib/release-checks.mjs';
import { stripHtmlComments, normaliseMarkup } from '../acceptance/normalise.mjs';

describe('npm package names', () => {
  it('splits scoped and unscoped names', () => {
    expect(parseNpmName('@dxbmark/icons')).toEqual({ scope: 'dxbmark', name: 'icons' });
    expect(parseNpmName('semver')).toEqual({ scope: null, name: 'semver' });
  });
  it.each([
    '',
    '@dxbmark',
    '@dxbmark/',
    '@/icons',
    '@dxbmark/icons/extra',
    '@dx/bmark/icons',
    'Icons',
    '.hidden',
    '_private',
    '@dxbmark/ic ons',
    '@dxbmark/icons?x=1',
    '@dxbmark/icons#frag',
    '@dxbmark/../icons',
    'a'.repeat(215),
    42,
    null,
  ])('rejects %j', (bad) => {
    expect(() => parseNpmName(bad)).toThrow(/npm package name/);
  });
});

describe('registry path (alert 2: only the first "/" was encoded)', () => {
  it('encodes the scope separator and keeps "@"', () => {
    expect(npmRegistryPath('@dxbmark/icons')).toBe('@dxbmark%2Ficons');
    expect(npmRegistryPath('semver')).toBe('semver');
  });
  it('builds the exact URL the release has always used', () => {
    expect(registryUrl()).toBe('https://registry.npmjs.org/@dxbmark%2Ficons');
  });
  it('refuses names with a second slash instead of building a partial path', () => {
    expect(() => npmRegistryPath('@a/b/c')).toThrow();
    expect(() => registryUrl('@a/b/c')).toThrow();
  });
});

describe('package URL (alert 3: only the first "@" was encoded)', () => {
  it('follows the purl spec for scoped and unscoped npm packages', () => {
    expect(npmPurl('@dxbmark/icons', '1.0.0')).toBe('pkg:npm/%40dxbmark/icons@1.0.0');
    expect(npmPurl('@tabler/icons', '3.56.0')).toBe('pkg:npm/%40tabler/icons@3.56.0');
    expect(npmPurl('semver', '7.7.3')).toBe('pkg:npm/semver@7.7.3');
  });
  it('percent-encodes characters that are not allowed raw in a version', () => {
    expect(npmPurl('semver', '1.0.0+build.1')).toBe('pkg:npm/semver@1.0.0%2Bbuild.1');
  });
  it('refuses an invalid name or an empty version', () => {
    expect(() => npmPurl('@a@b/c', '1.0.0')).toThrow();
    expect(() => npmPurl('@dxbmark/icons', '')).toThrow();
  });
});

describe('build rewrites (alert 1: a rewrite that did nothing)', () => {
  it('replaces text that occurs exactly once', () => {
    expect(replaceOnce('a b c', 'b', 'x')).toBe('a x c');
  });
  it('fails when the text is missing, so a stale rewrite cannot pass silently', () => {
    expect(() => replaceOnce('a b c', 'z', 'x', 'test')).toThrow(/not found/);
  });
  it('fails when the text occurs more than once', () => {
    expect(() => replaceOnce('b b', 'b', 'x', 'test')).toThrow(/more than once/);
  });
});

describe('HTML comment removal for SSR comparison (alert 4)', () => {
  it.each([
    ['<p><!-- a --></p>', '<p></p>'],
    ['<p><!--[--><!--]--></p>', '<p></p>'],
    ['<!<!-- x -->-- y -->z', 'z'],
    ['<!--<!-- a -->-->', ''],
    ['a<!-- unterminated', 'a unterminated'],
    ['a --> b', 'a  b'],
    ['a --!> b', 'a  b'],
    ['<<!---->!-- -->', ''],
    ['<p><!-- a --!>visible</p>', '<p>visible</p>'],
    ['<!-- a --!>visible<!-- b -->', 'visible'],
    ['<!-- a -->visible<!-- b --!>', 'visible'],
  ])('%j becomes %j', (input, out) => {
    const r = stripHtmlComments(input);
    expect(r).toBe(out);
    expect(r).not.toContain('<!--');
    expect(r).not.toContain('-->');
    expect(r).not.toContain('--!>');
  });
  it('normalises whitespace and Vue scope attributes as before', () => {
    expect(normaliseMarkup('<svg data-v-1a2b  class="x"><!-- c -->\n<path d="M0"/></svg>')).toBe(
      '<svg class="x"> <path d="M0"/></svg>',
    );
  });
});
