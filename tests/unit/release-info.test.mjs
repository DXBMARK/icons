import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { releaseStatus, RECORD_PATH } from '../../scripts/lib/release-info.mjs';

const INTEGRITY = 'sha512-MX7gepejPBKCiZXgOp1DUT4Cv1pjGYuoQ2SDvCEGIhnOVZ1l1DKIvingAxzQF8ZKv02nXWVvXYf8KfFYEg0RoA==';
const record = (over = {}, reg = {}) => ({
  package: '@dxbmark/icons',
  version: '1.0.0',
  tag: 'v1.0.0',
  ...over,
  registry: { state: 'confirmed', distTag: 'latest', latest: '1.0.0', integrity: INTEGRITY, ...reg },
});

describe('release status from the verified registry record', () => {
  it('is published only for a confirmed record of exactly the manifest version under latest', () => {
    expect(releaseStatus(record(), '1.0.0').state).toBe('published');
  });
  it.each([
    ['no record', null, '1.0.0'],
    ['another package', record({ package: '@other/icons' }), '1.0.0'],
    ['another version', record(), '1.1.0'],
    ['not confirmed', record({}, { state: 'mismatch' }), '1.0.0'],
    ['processing', record({}, { state: 'processing' }), '1.0.0'],
    ['no integrity', record({}, { integrity: null }), '1.0.0'],
    ['sha1 integrity', record({}, { integrity: 'sha1-abc' }), '1.0.0'],
    ['latest elsewhere', record({}, { latest: '0.0.0-stage' }), '1.0.0'],
    ['bad manifest version', record(), 'v1'],
  ])('is unknown, never "unpublished", with %s', (_, rec, v) => {
    const s = releaseStatus(rec, v);
    expect(s.state).toBe('unknown');
    expect(typeof s.why).toBe('string');
  });
  it('the committed record confirms 1.0.0 with the released tarball integrity', () => {
    const rec = JSON.parse(fs.readFileSync(RECORD_PATH, 'utf8'));
    expect(releaseStatus(rec, '1.0.0').state).toBe('published');
    expect(rec.registry.integrity).toBe(INTEGRITY);
    expect(rec.tagCommit).toBe('7292a18d48a0a3af551daccb78c90132d2c01492');
  });
});
