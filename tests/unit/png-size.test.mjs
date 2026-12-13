import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { pngSize } from '../../scripts/lib/png-size.mjs';

describe('social card size is read from the image', () => {
  it('reads the committed social card: 2560 x 1280', () => {
    const png = fs.readFileSync(new URL('../../.github/assets/social-preview.png', import.meta.url));
    expect(pngSize(png)).toEqual({ width: 2560, height: 1280 });
  });
  it('rejects anything that is not a PNG', () => {
    expect(() => pngSize(Buffer.from('GIF89a........................'))).toThrow(/PNG/);
    expect(() => pngSize(Buffer.alloc(10))).toThrow(/PNG/);
  });
});
