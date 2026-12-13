// Website shared layer (website/shared and website/reference.mjs): the highlighter escapes everything, the colour
// tokens meet WCAG contrast in both themes, and every code example on the site uses only entry points, components
// and icon data that exist in the built package. Run after `npm run build` (reads package/).
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { highlight, tokenize } from '../../website/shared/highlight.js';
import { THEMES, tokensCss } from '../../website/shared/tokens.mjs';
import { FRAMEWORKS, PACKAGE_MANAGERS, MARKS, PKG, snippet } from '../../website/shared/frameworks.js';
import { markPath, markSvg } from '../../website/shared/marks.mjs';
import { EXAMPLES, SECTIONS } from '../../website/reference.mjs';

const ROOT = path.resolve(import.meta.dirname, '../..');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package/package.json'), 'utf8'));
const types = ['index.d.ts', 'core.d.ts']
  .map((f) => fs.readFileSync(path.join(ROOT, 'package/dist/types', f), 'utf8'))
  .join('\n');

function lum(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [16, 8, 0]
    .map((s) => ((n >> s) & 255) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0);
}
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

describe('highlighter', () => {
  it('escapes every character that could start markup', () => {
    for (const src of [`const a = '<script>alert(1)</script>'; // "x" & <b>`, `<SCRIPT>x</SCRIPT><B>y</B>`]) {
      const out = highlight(src, 'tsx').toLowerCase();
      expect(out).not.toContain('<script');
      expect(out).not.toContain('<b>');
      expect(out.replace(/<\/?span[^>]*>/g, '')).not.toMatch(/[<>]/);
    }
  });
  it('ends an HTML comment at --> and at --!>, as browsers do', () => {
    for (const end of ['-->', '--!>']) {
      const src = `<!-- note ${end}<div class="a">`;
      const toks = tokenize(src, 'html');
      expect(toks[0]).toEqual(['com', `<!-- note ${end}`]);
      expect(toks.map((t) => t[1]).join('')).toBe(src);
    }
  });
  it('keeps the source text exactly', () => {
    const src = FRAMEWORKS.map((f) => f.example).join('\n');
    expect(
      tokenize(src, 'tsx')
        .map((t) => t[1])
        .join(''),
    ).toBe(src);
  });
});

describe('colour tokens', () => {
  for (const [name, t] of Object.entries(THEMES)) {
    it(`${name}: text and code colours reach 4.5:1`, () => {
      for (const fg of ['ink', 'muted', 'link']) expect(ratio(t[fg], t.paper)).toBeGreaterThanOrEqual(4.5);
      for (const fg of ['ink', 'muted']) expect(ratio(t[fg], t.panel)).toBeGreaterThanOrEqual(4.5);
      expect(ratio(t.tipInk, t.tip)).toBeGreaterThanOrEqual(4.5);
      for (const k of Object.keys(t).filter((k) => k.startsWith('tk') || k === 'codeInk' || k === 'codeGutter'))
        expect(ratio(t[k], t.codeBg), k).toBeGreaterThanOrEqual(4.5);
      expect(ratio(t.focus, t.paper)).toBeGreaterThanOrEqual(3);
    });
  }
  it('writes light on :root and dark on data-theme', () => {
    const css = tokensCss();
    expect(css).toMatch(/:root \{[\s\S]*--paper: #FFFFFF;/);
    expect(css).toMatch(/html\[data-theme='dark'\] \{[\s\S]*--paper: #101E34;/);
  });
});

describe('examples match the package', () => {
  const exportKeys = Object.keys(pkg.exports);
  const isExported = (spec) => {
    const sub = '.' + spec.slice(PKG.length);
    return exportKeys.some((k) => (k.includes('*') ? sub.startsWith(k.slice(0, k.indexOf('*'))) : k === sub));
  };
  const sources = [
    ...FRAMEWORKS.map((f) => [f.id, f.example]),
    ...Object.entries(EXAMPLES).map(([k, e]) => [k, e.code]),
  ];
  for (const [id, code] of sources) {
    it(`${id}: imports exist`, () => {
      for (const m of code.matchAll(/import\s+(type\s+)?(\{[^}]*\}|\w+)\s+from\s+'([^']+)'/g)) {
        const spec = m[3];
        if (!spec.startsWith(PKG)) continue;
        expect(isExported(spec), spec).toBe(true);
        if (m[2].startsWith('{'))
          for (const name of m[2]
            .slice(1, -1)
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)) {
            if (/^Icon/.test(name)) expect(types, name).toMatch(new RegExp(`\\b${name}\\b`));
            if (/^icon[A-Z]/.test(name))
              expect(fs.existsSync(path.join(ROOT, 'package/dist/esm/data', `${name}.js`)), name).toBe(true);
          }
      }
    });
  }
  it('ten frameworks and four package managers', () => {
    expect(FRAMEWORKS.map((f) => f.id)).toEqual([
      'react',
      'next',
      'vue',
      'svelte',
      'solid',
      'preact',
      'astro',
      'element',
      'html',
      'server',
    ]);
    expect(PACKAGE_MANAGERS.map((p) => p.command)).toEqual([
      `npm install ${PKG}`,
      `pnpm add ${PKG}`,
      `yarn add ${PKG}`,
      `bun add ${PKG}`,
    ]);
    expect(SECTIONS.map((s) => s.title)).toContain('Imports and tree shaking');
  });
});

describe('per-icon snippets', () => {
  const base = {
    component: 'IconServerCog',
    data: 'iconServerCog',
    id: 'server-cog',
    file: 'server-cog.svg',
    dir: 'outline',
    size: 24,
  };
  it('writes only props that differ from the defaults', () => {
    expect(snippet('react', { ...base, variant: 'outline', strokeWidth: 2 })).toBe(
      `import { IconServerCog } from '${PKG}';\n\n<IconServerCog size={24} />`,
    );
  });
  it('uses colour roles for duotone and one colour otherwise', () => {
    expect(
      snippet('react', { ...base, variant: 'duotone', colours: { primary: '#000000', secondary: '#FF0000' } }),
    ).toContain('primaryColor="#000000" secondaryColor="#FF0000"');
    expect(
      snippet('react', { ...base, variant: 'outline', colours: { primary: '#000000', secondary: '#FF0000' } }),
    ).toContain('color="#000000"');
  });
  it('uses kebab-case attributes in Vue and the Web Component', () => {
    expect(snippet('vue', { ...base, strokeWidth: 1.5 })).toContain(':stroke-width="1.5"');
    expect(snippet('element', { ...base, strokeWidth: 1.5 })).toContain('stroke-width="1.5"');
  });
  it('strips quotes from values', () => {
    expect(snippet('react', { ...base, title: 'a" onload="x' })).not.toContain('" onload');
  });
});

describe('brand marks', () => {
  it('every mark is a single-path Simple Icons drawing', () => {
    for (const slug of Object.keys(MARKS)) {
      expect(markPath(slug)).toMatch(/^[MmZzLlHhVvCcSsQqTtAae0-9.,\s-]+$/);
      expect(markSvg(slug)).toContain('aria-hidden="true"');
    }
  });
});
