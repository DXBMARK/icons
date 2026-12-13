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
  it('accepts a later release when the record and manifest agree', () => {
    const later = record({ version: '2.3.4', tag: 'v2.3.4' }, { latest: '2.3.4' });
    expect(releaseStatus(later, '2.3.4').state).toBe('published');
    expect(releaseStatus(later, '2.3.5').state).toBe('unknown');
  });

  it('the committed registry record is internally consistent', () => {
    const rec = JSON.parse(fs.readFileSync(RECORD_PATH, 'utf8'));
    expect(rec.package).toBe('@dxbmark/icons');
    expect(rec.tag).toBe(`v${rec.version}`);
    expect(rec.tagCommit).toMatch(/^[0-9a-f]{40}$/);
    expect(rec.registry.state).toBe('confirmed');
    expect(rec.registry.distTag).toBe('latest');
    expect(rec.registry.latest).toBe(rec.version);
    expect(rec.registry.integrity).toMatch(/^sha512-[A-Za-z0-9+/]{86}==$/);
    expect(releaseStatus(rec, rec.version).state).toBe('published');
  });
});
