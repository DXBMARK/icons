import { describe, it, expect, vi } from 'vitest';
import { createElement as h } from 'react';
import { renderToStaticMarkup as r } from 'react-dom/server';
import { toSvg, resolve, parseSize, parseStroke } from '../../package/dist/esm/core/render.js';
import { iconHome, iconDxCybersecurity, iconHomeFilled } from '../../package/dist/esm/data.js';
import { IconHome } from '../../package/dist/esm/index.js';

vi.spyOn(console, 'warn').mockImplementation(() => {});
const sw = (svg) => svg.match(/stroke-width="([^"]*)"/)[1];
const wellFormed = (svg) => {
  expect(svg).not.toMatch(/NaN|Infinity|undefined|null/);
  expect(svg.startsWith('<svg ')).toBe(true);
  expect(svg.endsWith('</svg>')).toBe(true);
};

describe('size and stroke width', () => {
  const cases = [
    [{}, '24', '2'],
    [{ size: 48 }, '48', '2'],
    [{ size: '32' }, '32', '2'],
    [{ size: '32px' }, '32px', '2'],
    [{ size: '1em' }, '1em', '2'],
    [{ size: '1.5rem' }, '1.5rem', '2'],
    [{ size: '100%' }, '100%', '2'],
    [{ size: 0 }, '0', '2'],
    [{ size: 4096 }, '4096', '2'],
    [{ size: 48, absoluteStrokeWidth: true }, '48', '1'],
    [{ size: '48px', absoluteStrokeWidth: true }, '48px', '1'],
    [{ size: 18, strokeWidth: 1.5, absoluteStrokeWidth: true }, '18', '2'],
    [{ size: 7, absoluteStrokeWidth: true }, '7', '6.85714'],
    [{ size: 0, absoluteStrokeWidth: true }, '0', '2'],
    [{ size: '1em', absoluteStrokeWidth: true }, '1em', '2'],
    [{ strokeWidth: 1.25 }, '24', '1.25'],
    [{ strokeWidth: 0 }, '24', '0'],
    [{ stroke: '1.75' }, '24', '1.75'],
  ];
  it.each(cases)('%j', (o, width, stroke) => {
    const s = toSvg(iconHome, o);
    wellFormed(s);
    expect(s).toContain(`width="${width}"`);
    expect(sw(s)).toBe(stroke);
  });
  it('relative sizes with absoluteStrokeWidth keep the stroke constant on screen', () => {
    const s = toSvg(iconHome, { size: '1em', absoluteStrokeWidth: true });
    expect(s.match(/vector-effect="non-scaling-stroke"/g).length).toBe(iconHome.o.length);
    expect(toSvg(iconHome, { size: 32, absoluteStrokeWidth: true })).not.toContain('vector-effect');
  });
  it.each([[-1], [NaN], [Infinity], ['abc'], ['12 px'], ['-3em'], [{}], [true]])(
    'invalid size %j falls back to 24',
    (size) => {
      const s = toSvg(iconHome, { size, absoluteStrokeWidth: true });
      wellFormed(s);
      expect(s).toContain('width="24"');
    },
  );
  it.each([[-2], ['x'], [NaN], [Infinity], [{}]])('invalid strokeWidth %j falls back to 2', (strokeWidth) => {
    expect(sw(toSvg(iconHome, { strokeWidth }))).toBe('2');
  });
  it('helpers report pixel sizes and scaling', () => {
    expect(parseSize('2em')).toEqual({ value: '2em', px: null });
    expect(parseSize(12)).toEqual({ value: 12, px: 12 });
    expect(parseStroke('-1')).toBe(2);
    expect(parseStroke(1.5)).toBe(1.5);
  });
  it('React components follow the same rules', () => {
    const s = r(h(IconHome, { size: '1em', absoluteStrokeWidth: true }));
    wellFormed(s);
    expect(s).toContain('vector-effect="non-scaling-stroke"');
    expect(r(h(IconHome, { size: 48, absoluteStrokeWidth: true }))).toContain('stroke-width="1"');
  });
});

describe('colours and accessibility', () => {
  it('custom colours and duotone roles', () => {
    const s = toSvg(iconDxCybersecurity, {
      variant: 'duotone',
      primaryColor: '#0A1F46',
      secondaryColor: 'var(--brand)',
    });
    expect(s).toContain('#0A1F46');
    expect(s).toContain('var(--brand)');
    expect(s).toContain('dxi-duotone');
  });
  it('filled icons use fill colour and no stroke', () => {
    const s = toSvg(iconHomeFilled, { color: 'rgb(1 2 3)' });
    expect(s).toContain('fill="rgb(1 2 3)"');
    expect(s).toContain('stroke="none"');
  });
  it('decorative by default, labelled with a title', () => {
    expect(toSvg(iconHome)).toContain('aria-hidden="true"');
    const s = toSvg(iconHome, { title: 'Home & <office>' });
    expect(s).toContain('role="img"');
    expect(s).not.toContain('aria-hidden');
    expect(s).toContain('<title>Home &amp; &lt;office&gt;</title>');
  });
});

describe('untrusted input', () => {
  it.each([
    'url(https://evil.example/x.svg)',
    'url( "http://a" )',
    'javascript:alert(1)',
    'red" onload="x',
    'expression(alert(1))',
    'data:image/svg+xml,x',
  ])('rejects colour %j', (c) => {
    for (const k of ['color', 'primaryColor', 'secondaryColor']) {
      const s = toSvg(iconDxCybersecurity, { variant: 'duotone', [k]: c });
      wellFormed(s);
      expect(s).not.toMatch(/evil|javascript:|onload|expression\(|data:/);
    }
  });
  it('refuses every url() colour, local references included (stricter rule since 1.0.0-rc.2)', () => {
    expect(toSvg(iconHome, { color: 'url(#grad)' })).not.toContain('url(');
  });
  it('drops event handlers, links, style and malformed names from extra attributes', () => {
    const s = toSvg(iconHome, {
      attributes: {
        onload: 'x',
        ONCLICK: 'x',
        href: '#a',
        'xlink:href': 'http://a',
        style: 'background:url(http://a)',
        'a b': '1',
        '"x': '1',
        'data-id': 'ok',
        'aria-label': 'Home',
      },
    });
    wellFormed(s);
    expect(s).not.toMatch(/onload|onclick|href|style|a b/i);
    expect(s).toContain('data-id="ok"');
    expect(s).toContain('aria-label="Home"');
  });
  it('escapes attribute values', () => {
    expect(toSvg(iconHome, { attributes: { 'data-x': 'a"b&c' } })).toContain('data-x="a&quot;b&amp;c"');
    const c = toSvg(iconHome, { className: 'a" onclick="b' });
    wellFormed(c);
    expect(c).not.toMatch(/onclick="/);
    expect(c).toMatch(/class="dxi dxi-home a[^"]*"/);
  });
  it('removes unsafe elements and attributes from caller-provided icon data', () => {
    const bad = {
      id: 'x"><script>',
      o: [
        ['script', { src: 'a' }],
        ['image', { href: 'http://a' }],
        ['foreignObject', {}],
        ['path', { d: 'M1 1L2 2', onclick: 'x', href: 'http://a', style: 'x', fill: 'url(http://a)' }],
        'junk',
        null,
      ],
    };
    const s = toSvg(bad);
    wellFormed(s);
    expect(s).not.toMatch(/<script|<image|foreignObject|onclick|href|style=|url\(/i);
    expect(s).toMatch(/><path d="M1 1L2 2"\/><\/svg>$/);
  });
  it('package icon data passes the checks unchanged', () => {
    expect(resolve(iconHome).children.length).toBe(iconHome.o.length);
  });
});
