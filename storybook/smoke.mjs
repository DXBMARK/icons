// Renders every Storybook story to HTML with the official composeStories API (React SSR). Browser-based runs: tests/playwright.
// Run with `npm run smoke`: @dxbmark/icons is linked from ../package, and --preserve-symlinks keeps one React instance.
import { buildSync } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
const files = fs.readdirSync('stories').filter((f) => f.endsWith('.stories.jsx'));
const entry =
  `import { composeStories } from '@storybook/react-vite'; import { renderToStaticMarkup } from 'react-dom/server'; import { createElement as h } from 'react';\n` +
  files.map((f, i) => `import * as S${i} from './stories/${f}';`).join('\n') +
  `\nlet n = 0, fail = 0; for (const [file, mod] of [${files.map((f, i) => `['${f}', S${i}]`).join(',')}]) { for (const [name, Story] of Object.entries(composeStories(mod))) { try { const html = renderToStaticMarkup(h(Story)); if (!html.includes('<svg') && !html.includes('<table') && !html.includes('<pre')) throw new Error('empty'); n++; } catch (e) { fail++; console.log('FAIL', file, name, e.message); } } }\nconsole.log(n + ' stories rendered, ' + fail + ' failed'); process.exit(fail ? 1 : 0);`;
fs.writeFileSync('.smoke-entry.jsx', entry);
buildSync({
  entryPoints: ['.smoke-entry.jsx'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  jsx: 'automatic',
  outfile: '.smoke.mjs',
  packages: 'external',
  logLevel: 'error',
});
await import(path.resolve('.smoke.mjs'));
