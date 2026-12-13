// Regression tests for the production frontend regression of 13 Dec 2026: after a deploy, a returning visitor
// could get the new HTML with the previous deploy's stylesheets and scripts from the browser cache, because the
// site referenced them by unversioned names. Every stylesheet, script and data reference now carries one
// content version.
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  assetVersion,
  isLocalAsset,
  versionHtml,
  versionScript,
  versionSite,
} from '../../scripts/lib/asset-version.mjs';

const V = 'abcdef012345';

describe('which references are versioned', () => {
  it.each(['assets/style.css', './app.js', 'catalogue.json', 'explorer/app.js', '../assets/tokens.css'])(
    'local %s',
    (ref) => expect(isLocalAsset(ref)).toBe(true),
  );
  it.each([
    'https://fonts.googleapis.com/css2?family=Inter',
    '//cdn.example.com/x.js',
    'data:text/css,body{}',
    'style.css?v=abcdef012345',
    'app.js#x',
    'favicon.svg',
    'og.png',
    'fonts/inter.woff2',
    '@dxbmark/icons',
    'storybook/',
  ])('not %s', (ref) => expect(isLocalAsset(ref)).toBe(false));
});

describe('HTML pages', () => {
  it('versions stylesheets, preloads and scripts, and leaves everything else alone', () => {
    const html = [
      '<link rel="stylesheet" href="assets/tokens.css">',
      '<link rel="modulepreload" href="assets/motion.js">',
      '<link rel="icon" href="favicon.svg">',
      '<link rel="preconnect" href="https://fonts.gstatic.com">',
      '<script type="module" src="assets/app.js"></script>',
      '<a href="assets/style.css">a link, not a stylesheet</a>',
      '<script type="application/ld+json">{"url":"https://icons.dxbmark.com/"}</script>',
    ].join('\n');
    const out = versionHtml(html, V);
    expect(out).toContain(`href="assets/tokens.css?v=${V}"`);
    expect(out).toContain(`href="assets/motion.js?v=${V}"`);
    expect(out).toContain(`src="assets/app.js?v=${V}"`);
    expect(out).toContain('href="favicon.svg"');
    expect(out).toContain('href="https://fonts.gstatic.com"');
    expect(out).toContain('<a href="assets/style.css">');
    expect(out).toContain('{"url":"https://icons.dxbmark.com/"}');
  });
});

describe('scripts', () => {
  it('versions static and dynamic imports and fetches of site files only', () => {
    const js = [
      "import { $ } from './shared.js';",
      "import './polyfill.js';",
      "const m = await import('./motion.js');",
      "const r = await fetch('catalogue.json');",
      "const e = `import { IconCloud } from '@dxbmark/icons';`;",
      'const u = fetch(`${base}/catalogue.json`);',
      "const x = fetch('https://registry.npmjs.org/@dxbmark/icons');",
    ].join('\n');
    const out = versionScript(js, V);
    expect(out).toContain(`from './shared.js?v=${V}'`);
    expect(out).toContain(`import './polyfill.js?v=${V}';`);
    expect(out).toContain(`import('./motion.js?v=${V}')`);
    expect(out).toContain(`fetch('catalogue.json?v=${V}')`);
    // Code examples shown to readers, template literals and other sites are unchanged.
    expect(out).toContain("from '@dxbmark/icons';`");
    expect(out).toContain('fetch(`${base}/catalogue.json`)');
    expect(out).toContain("fetch('https://registry.npmjs.org/@dxbmark/icons')");
  });
});

describe('a built site', () => {
  let dir;
  const write = (rel, text) => {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), text);
  };
  const read = (rel) => fs.readFileSync(path.join(dir, rel), 'utf8');
  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'asset-version-'));
    write(
      'index.html',
      '<link rel="stylesheet" href="assets/style.css"><script type="module" src="assets/app.js"></script>',
    );
    write(
      'explorer/index.html',
      '<link rel="stylesheet" href="style.css"><script type="module" src="app.js"></script>',
    );
    write('assets/style.css', 'body { color: red }');
    write('assets/app.js', "import './shared.js';\nimport { a } from './shared.js';");
    write('assets/shared.js', 'export const a = 1;');
    write('explorer/style.css', '.grid {}');
    write('explorer/app.js', "fetch('catalogue.json');");
    write('explorer/catalogue.json', '[]');
  });
  afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

  it('gives every page and script reference the same version', () => {
    const { version, changed } = versionSite(dir);
    expect(version).toMatch(/^[0-9a-f]{12}$/);
    expect(changed).toEqual({ 'index.html': 2, 'explorer/index.html': 2, 'assets/app.js': 2, 'explorer/app.js': 1 });
    expect(read('index.html')).toContain(`assets/style.css?v=${version}`);
    expect(read('explorer/app.js')).toBe(`fetch('catalogue.json?v=${version}');`);
  });

  it('is stable when run twice', () => {
    const first = versionSite(dir);
    const html = read('index.html');
    const second = versionSite(dir);
    expect(second.version).toBe(first.version);
    expect(read('index.html')).toBe(html);
  });

  it('changes the version when any stylesheet, script or data file changes, and not otherwise', () => {
    const before = assetVersion(dir);
    write('index.html', '<p>new markup only</p>');
    expect(assetVersion(dir)).toBe(before);
    write('assets/style.css', 'body { color: blue }');
    const css = assetVersion(dir);
    expect(css).not.toBe(before);
    write('explorer/catalogue.json', '[1]');
    expect(assetVersion(dir)).not.toBe(css);
  });
});
