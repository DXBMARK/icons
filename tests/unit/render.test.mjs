// Renderer correctness and input-safety tests (core renderer used by every adapter and by toSvg).
import { describe, it, expect, vi } from 'vitest';
import { resolve, toSvg, parseSize, parseStroke, isSafeAttribute } from '../../src/core/render.js';

const icon = {
  id: 'home',
  o: [
    ['path', { d: 'M5 12l-2 0l9 -9l9 9l-2 0' }],
    ['path', { d: 'M9 21v-6a2 2 0 0 1 2 -2h2' }],
  ],
  r: { a: [1], f: [] },
  fl: [['path', { d: 'M3 3h18v18h-18z' }]],
};
const NUMERIC = /(NaN|Infinity|undefined|null)/;
const sw = (s) => /stroke-width="([^"]*)"/.exec(s)?.[1];
const wellFormed = (s) =>
  s.startsWith('<svg ') && s.endsWith('</svg>') && !NUMERIC.test(s) && s.match(/</g).length === s.match(/>/g).length;
vi.spyOn(console, 'warn').mockImplementation(() => {});

describe('size and stroke width', () => {
  it('numeric sizes', () => {
    for (const n of [16, 24, 32, 48, 192, 0.5]) {
      const s = toSvg(icon, { size: n });
      expect(s).toContain(`width="${n}"`);
      expect(wellFormed(s)).toBe(true);
    }
  });
  it('numeric strings and px', () => {
    expect(parseSize('32')).toEqual({ value: 32, px: 32 });
    expect(parseSize('32px')).toEqual({ value: '32px', px: 32 });
  });
  it('CSS lengths pass through', () => {
    for (const v of ['1em', '1.5rem', '100%', '2ch', '10vw']) {
      const s = toSvg(icon, { size: v });
      expect(s).toContain(`width="${v}"`);
      expect(wellFormed(s)).toBe(true);
    }
  });
  it('absoluteStrokeWidth with a CSS length keeps a valid stroke (previous defect: NaN)', () => {
    const s = toSvg(icon, { size: '1em', strokeWidth: 1.5, absoluteStrokeWidth: true });
    expect(sw(s)).toBe('1.5');
    expect(s).toContain('vector-effect="non-scaling-stroke"');
    expect(wellFormed(s)).toBe(true);
  });
  it('absoluteStrokeWidth with numeric and px sizes scales the stroke', () => {
    expect(sw(toSvg(icon, { size: 48, absoluteStrokeWidth: true }))).toBe('1');
    expect(sw(toSvg(icon, { size: '12px', strokeWidth: 1, absoluteStrokeWidth: true }))).toBe('2');
    expect(sw(toSvg(icon, { size: 36, strokeWidth: 1, absoluteStrokeWidth: true }))).toBe('0.666667');
  });
  it('zero size never divides by zero', () => {
    const s = toSvg(icon, { size: 0, absoluteStrokeWidth: true });
    expect(s).toContain('width="0"');
    expect(wellFormed(s)).toBe(true);
  });
  it('invalid, negative and non-finite sizes fall back to 24', () => {
    for (const v of [-4, NaN, Infinity, -Infinity, 'abc', '12 px', '1em; color:red', '-2em', {}, [], true]) {
      const s = toSvg(icon, { size: v, absoluteStrokeWidth: true });
      expect(s).toContain('width="24"');
      expect(wellFormed(s)).toBe(true);
    }
  });
  it('large sizes stay finite', () => {
    const s = toSvg(icon, { size: 1e6, absoluteStrokeWidth: true });
    expect(wellFormed(s)).toBe(true);
    expect(Number(sw(s))).toBeGreaterThan(0);
  });
  it('fractional, invalid and negative stroke widths', () => {
    expect(parseStroke(1.25)).toBe(1.25);
    expect(parseStroke('0.5')).toBe(0.5);
    expect(parseStroke(0)).toBe(0);
    for (const v of [-1, NaN, Infinity, 'wide', '1px', {}]) expect(parseStroke(v)).toBe(2);
  });
});

describe('colours', () => {
  it('custom colours apply to the right roles', () => {
    const s = toSvg(icon, { variant: 'duotone', primaryColor: '#112233', secondaryColor: 'rgb(1 2 3)' });
    expect(s).toContain('stroke="#112233"');
    expect(s).toContain('stroke="rgb(1 2 3)"');
  });
  it('CSS variables are allowed', () => {
    expect(toSvg(icon, { color: 'var(--brand, #000)' })).toContain('stroke="var(--brand, #000)"');
  });
  it('unsafe colours are rejected', () => {
    for (const c of [
      'url(https://example.com/x)',
      'red" onload="alert(1)',
      '<script>',
      'javascript:alert(1)',
      'expression(alert(1))',
      'red;fill:url(#x)',
    ]) {
      const s = toSvg(icon, { color: c, primaryColor: c, secondaryColor: c, variant: 'duotone' });
      expect(s).not.toMatch(/url\(|javascript:|<script|onload|expression\(/i);
      expect(wellFormed(s)).toBe(true);
    }
  });
});

describe('accessibility attributes', () => {
  it('decorative by default', () => {
    const s = toSvg(icon);
    expect(s).toContain('aria-hidden="true"');
    expect(s).toContain('focusable="false"');
    expect(s).not.toContain('role=');
  });
  it('a title makes it an image with an accessible name', () => {
    const s = toSvg(icon, { title: 'Home <page>' });
    expect(s).toContain('role="img"');
    expect(s).toContain('<title>Home &lt;page&gt;</title>');
    expect(s).not.toContain('aria-hidden');
  });
  it('labelled icons are images', () => {
    expect(resolve(icon, { labelled: true }).attrs.role).toBe('img');
  });
});

describe('input safety', () => {
  it('attribute name rules', () => {
    expect(isSafeAttribute('data-x', '1')).toBe(true);
    expect(isSafeAttribute('aria-label', 'Home')).toBe(true);
    for (const n of [
      'onload',
      'onClick',
      'href',
      'xlink:href',
      'src',
      'style',
      'xmlns:xlink',
      'a b',
      '"x',
      '',
      'begin',
    ])
      expect(isSafeAttribute(n, 'x')).toBe(false);
    for (const v of ['url(#a)', 'javascript:x', 'data:text/html,x', '<b>', null, undefined, NaN, Infinity, {}])
      expect(isSafeAttribute('fill', v)).toBe(false);
  });
  it('extra attributes are filtered in toSvg', () => {
    const s = toSvg(icon, {
      attributes: {
        'data-test': 'ok',
        onload: 'alert(1)',
        href: 'https://x',
        style: 'background:url(x)',
        'x y': '1',
        'aria-label': 'Home "x"',
      },
    });
    expect(s).toContain('data-test="ok"');
    expect(s).toContain('aria-label="Home &quot;x&quot;"');
    expect(s).not.toMatch(/onload|href=|style=|x y/);
    expect(wellFormed(s)).toBe(true);
  });
  it('unsafe elements and attributes in caller icon data are removed', () => {
    const evil = {
      id: 'evil"><script>',
      o: [
        ['path', { d: 'M0 0h1', onclick: 'x()', style: 'fill:url(//x)' }],
        ['script', { src: 'x.js' }],
        ['foreignObject', {}],
        ['image', { href: 'https://x/y.png' }],
        ['use', { href: '#a' }],
        ['circle', { cx: 12, cy: 12, r: 2, fill: 'url(https://x)' }],
        'junk',
        [42, {}],
      ],
      r: { a: [5, 9], f: [0, 7] },
    };
    for (const v of ['outline', 'duotone']) {
      const s = toSvg(evil, { variant: v });
      expect(s).not.toMatch(/<script|foreignObject|<image|<use|onclick|style=|url\(/i);
      expect(s).toContain('class="dxi dxi-evilscript');
      expect(wellFormed(s)).toBe(true);
    }
  });
  it('malformed icon data throws a clear error', () => {
    for (const bad of [null, undefined, 1, 'home', {}, { o: 'x' }])
      expect(() => resolve(bad)).toThrow(/Invalid icon data/);
  });
  it('shipped icons are unchanged by the safety filter', async () => {
    const data = await import('../../package/dist/esm/data.js');
    let n = 0;
    for (const ic of Object.values(data).filter((x) => x && typeof x === 'object')) {
      const r = resolve(ic, { quiet: true });
      expect(r.children.length).toBe(ic.o ? ic.o.length : ic.fl.length);
      n++;
    }
    expect(n).toBeGreaterThan(6900);
  }, 60000);
});

describe('adapters sanitise caller data', () => {
  it('React DxIcon and createIcon drop unsafe nodes; generated components keep shipped data', async () => {
    const { renderToStaticMarkup } = await import('react-dom/server');
    const { createElement: h } = await import('react');
    const { DxIcon, createIcon } = await import('../../package/dist/esm/react/runtime.js');
    const { default: IconHome } = await import('../../package/dist/esm/icons/IconHome.js');
    const evil = {
      id: 'x',
      o: [
        ['path', { d: 'M0 0h1', onclick: 'x()' }],
        ['script', {}],
        ['image', { href: 'https://x' }],
      ],
    };
    for (const html of [
      renderToStaticMarkup(h(DxIcon, { icon: evil })),
      renderToStaticMarkup(h(createIcon(evil, 'X'))),
    ]) {
      expect(html).not.toMatch(/onclick|<script|<image/i);
      expect(html).toContain('<path d="M0 0h1"');
    }
    expect(renderToStaticMarkup(h(IconHome, { size: '1em', absoluteStrokeWidth: true }))).toMatch(
      /stroke-width="2".*vector-effect="non-scaling-stroke"/s,
    );
  }, 60000);
});

describe('review findings (independent review pass)', () => {
  it('toSvg: aria-label in attributes makes the icon an image, not hidden', () => {
    const s = toSvg(icon, { attributes: { 'aria-label': 'Home' } });
    expect(s).toContain('role="img"');
    expect(s).not.toContain('aria-hidden');
  });
  it('toSvg: reserved attributes are not duplicated, in any case', () => {
    const s = toSvg(icon, { attributes: { viewbox: '0 0 48 48', Width: '9', xmlns: 'x', class: 'y' } });
    expect(s.match(/viewbox=/gi).length).toBe(1);
    expect(s.match(/\swidth=/gi).length).toBe(1);
    expect(s).not.toContain('class="y"');
  });
  it('malformed duotone roles do not throw', () => {
    const odd = { id: 'odd', o: [['path', { d: 'M0 0h1' }]], r: { a: 1, f: 'x' } };
    expect(() => toSvg(odd, { variant: 'duotone' })).not.toThrow();
    const bad = { id: 'bad', o: 'nope', fl: [['path', { d: 'M0 0h1' }]] };
    expect(toSvg(bad)).toContain('d="M0 0h1"');
  });
  it('React: explicit stroke wins over IconProvider strokeWidth; DxIcon without icon gives a clear error', async () => {
    const { renderToStaticMarkup } = await import('react-dom/server');
    const { createElement: h } = await import('react');
    const { IconProvider, DxIcon } = await import('../../package/dist/esm/react/runtime.js');
    const { default: IconHome } = await import('../../package/dist/esm/icons/IconHome.js');
    const html = renderToStaticMarkup(h(IconProvider, { value: { strokeWidth: 2 } }, h(IconHome, { stroke: 1 })));
    expect(html).toContain('stroke-width="1"');
    expect(() => renderToStaticMarkup(h(DxIcon, {}))).toThrow(/Invalid icon data/);
  }, 60000);
});
