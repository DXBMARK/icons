import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { createElement as h } from 'react';
import { renderToStaticMarkup as r } from 'react-dom/server';
import * as all from '../../package/dist/esm/index.js';
import * as data from '../../package/dist/esm/data.js';
import metadata from '../../package/dist/esm/metadata.js';
import { nodesOf, variantsOf } from '../../package/dist/esm/core/render.js';
const names = Object.keys(all).filter((n) => n.startsWith('Icon') && n !== 'IconProvider' && n !== 'IconContext');
const dataNames = Object.keys(data).filter((n) => n.startsWith('icon'));
describe('catalogue', () => {
  it('exports every Tabler outline and filled icon, aliases and DXBMARK Core', () => {
    expect(metadata.counts).toMatchObject({
      outline: 5543,
      filled: 1373,
      upstreamTotal: 6916,
      dxbmarkCore: 36,
      aliases: 67,
    });
    expect(names.length).toBe(5543 + 1373 + 67 + 36);
    expect(dataNames.length).toBe(5543 + 1373 + 36);
  });
  it('every component renders valid SVG on the 24 grid, in every supported variant', () => {
    for (const n of names)
      for (const v of all[n].variants) {
        const s = r(h(all[n], { variant: v }));
        expect(s.startsWith('<svg')).toBe(true);
        expect(s).toContain('viewBox="0 0 24 24"');
      }
  });
  it('no output references external resources or scripts', () => {
    for (const n of names)
      for (const v of all[n].variants)
        expect(/<script|href=|url\(|on[a-z]+=/i.test(r(h(all[n], { variant: v })))).toBe(false);
  });
  it('one SVG file per icon and variant', () => {
    expect(fs.readdirSync('package/dist/svg/outline').length).toBe(5543);
    expect(fs.readdirSync('package/dist/svg/filled').length).toBe(1373);
    expect(fs.readdirSync('package/dist/svg/duotone').length).toBe(metadata.duotone.eligible);
  });
});
describe('Premium Duotone', () => {
  it('covers every non-brand outline icon and no brand icon', () => {
    for (const m of metadata.icons) expect(Boolean(data[m.data].r)).toBe(!m.trademark);
    expect(metadata.duotone.eligible).toBe(5543 - 388);
  });
  it('roles only point at existing paths and never change geometry', () => {
    for (const m of metadata.icons.filter((i) => i.duotone)) {
      const d = data[m.data];
      const n = d.o.length;
      for (const i of [...d.r.a, ...d.r.f]) expect(i >= 0 && i < n).toBe(true);
      const duo = nodesOf(d, 'duotone');
      const strokes = duo.filter(([, a]) => a.stroke !== 'none');
      expect(strokes.map(([, a]) => a.d)).toEqual(d.o.map(([, a]) => a.d));
    }
  });
  it('two-colour classes have an accent, single-colour classes have none', () => {
    for (const m of metadata.icons.filter((i) => i.duotone)) {
      const two = ['modifier', 'off-slash', 'content', 'marker', 'dot', 'detail', 'manual'].includes(m.duotone.class);
      expect(m.duotone.accent.length > 0).toBe(two);
    }
  });
  it('accent never takes over the icon (ink ratio at most 0.55)', () => {
    for (const m of metadata.icons.filter((i) => i.duotone && i.duotone.accent.length && i.duotone.class !== 'manual'))
      expect(m.duotone.accentInkRatio).toBeLessThanOrEqual(0.55);
  });
  it('Core icons support outline and duotone', () => {
    for (const c of metadata.dxbmark) {
      expect(variantsOf(data[c.data]).slice(0, 2)).toEqual(['outline', 'duotone']);
      expect(all[c.component].variants).toContain('duotone');
    }
  });
  it('default duotone uses navy structure and orange accent', () => {
    const s = r(h(all.IconDxCybersecurity, { variant: 'duotone', primaryColor: '#0A1F46' }));
    expect(s).toContain('#0A1F46');
    expect(s).toContain('#F97E1B');
  });
});
describe('rejected design directions', () => {
  it('is absent from exports, metadata and types', () => {
    expect(JSON.stringify(metadata)).not.toMatch(/Interlock|Precision Line|"variants":\[[^\]]*signature/);
    for (const n of names) expect(all[n].variants).not.toContain('signature');
    expect(fs.readFileSync('package/dist/types/data.d.ts', 'utf8')).not.toContain('signature');
  });
});
