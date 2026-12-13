import { describe, it, expect } from 'vitest';
import { canonicalFrom } from '../../scripts/lib/site-url.mjs';

describe('website canonical address', () => {
  it('is always https, even when GitHub Pages reports http', () => {
    expect(canonicalFrom('http://icons.dxbmark.com', '')).toBe('https://icons.dxbmark.com/');
    expect(canonicalFrom('https://dxbmark.github.io', '/icons')).toBe('https://dxbmark.github.io/icons/');
  });
  it('defaults to the production address for local builds', () => {
    expect(canonicalFrom(undefined, undefined)).toBe('https://icons.dxbmark.com/');
  });
  it('rejects anything that is not a plain origin and path', () => {
    expect(() => canonicalFrom('javascript:alert(1)')).toThrow();
    expect(() => canonicalFrom('https://icons.dxbmark.com/"><script>')).toThrow();
    expect(() => canonicalFrom('https://icons.dxbmark.com', '/icons"><x')).toThrow();
  });
});
