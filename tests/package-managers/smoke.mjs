// Package manager smoke test for @dxbmark/icons (website and documentation scope: nothing here touches the package).
// Installs the package into a fresh, isolated consumer project with one package manager and checks what a consumer
// relies on: dependency resolution, ESM imports, require() of the ESM build, subpath exports, TypeScript
// declarations and React rendering. Writes one JSON result line per check.
//
//   node tests/package-managers/smoke.mjs <npm|pnpm|yarn-classic|yarn-pnp|bun> <spec> [workdir]
//   spec: "@dxbmark/icons@1.0.0" (the published package) or a path to a packed .tgz
//
// Binaries come from the environment: SMOKE_NPM, SMOKE_PNPM, SMOKE_YARN_CLASSIC, SMOKE_YARN_BERRY, SMOKE_BUN (each may be
// "node /path/to/cli.js"). The names avoid the YARN_ prefix, which Yarn reads as its own settings. Nothing is installed globally and no lockfile or cache outside the workdir is written,
// except each tool's own download cache.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const [pm, rawSpec, workArg] = process.argv.slice(2);
if (!pm || !rawSpec) {
  console.error('usage: smoke.mjs <npm|pnpm|yarn-classic|yarn-pnp|bun> <spec> [workdir]');
  process.exit(2);
}
const spec = rawSpec.endsWith('.tgz') ? path.resolve(rawSpec) : rawSpec;
const dir = path.resolve(workArg || fs.mkdtempSync(path.join(os.tmpdir(), `dxi-${pm}-`)));
fs.mkdirSync(dir, { recursive: true });
const bin = (name, fallback) => (process.env[name] || fallback).split(' ');
const TOOLS = {
  npm: bin('SMOKE_NPM', 'npm'),
  pnpm: bin('SMOKE_PNPM', 'pnpm'),
  'yarn-classic': bin('SMOKE_YARN_CLASSIC', 'yarn'),
  'yarn-pnp': bin('SMOKE_YARN_BERRY', 'yarn'),
  bun: bin('SMOKE_BUN', 'bun'),
};
const tool = TOOLS[pm];
if (!tool) throw new Error('unknown package manager ' + pm);
// Children get no credentials: variables that look like tokens, keys or passwords are removed, and telemetry is off.
// Nothing here publishes, logs in or writes outside the workdir (besides each tool's own download cache).
const SECRET = /TOKEN|SECRET|PASSW|_AUTH|AUTH_|CREDENTIAL|API_?KEY|PRIVATE_KEY|COOKIE|SESSION/i;
const baseEnv = Object.fromEntries(Object.entries(process.env).filter(([k]) => !SECRET.test(k)));
Object.assign(baseEnv, { DO_NOT_TRACK: '1', YARN_ENABLE_TELEMETRY: '0', NEXT_TELEMETRY_DISABLED: '1', CI: '1' });
const run = (cmd, args, opts = {}) =>
  execFileSync(cmd, args, {
    cwd: dir,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    ...opts,
    env: { ...baseEnv, ...(opts.env || {}) },
  }).trim();
const pmRun = (args, opts) => run(tool[0], [...tool.slice(1), ...args], opts);
const results = [];
const record = (check, ok, detail = '') => {
  results.push({ pm, check, ok, detail: String(detail).slice(0, 400) });
  console.log(JSON.stringify(results.at(-1)));
};
const attempt = (check, fn) => {
  try {
    record(check, true, fn());
  } catch (e) {
    record(check, false, (e.stderr || e.stdout || e.message || String(e)).toString().split('\n').slice(-6).join(' '));
  }
};

// ---- consumer project
// Yarn 4 needs the package name in front of a file: range; the other managers take the bare path.
const dep = spec.endsWith('.tgz') ? (pm === 'yarn-pnp' ? `@dxbmark/icons@file:${spec}` : spec) : spec;
fs.writeFileSync(
  path.join(dir, 'package.json'),
  JSON.stringify({ name: 'dxi-consumer', private: true, version: '0.0.0', type: 'module' }, null, 2),
);
fs.writeFileSync(
  path.join(dir, 'esm.mjs'),
  `import { IconHome, IconServerCog } from '@dxbmark/icons';
import { iconHome } from '@dxbmark/icons/data';
import { toSvg } from '@dxbmark/icons/svg-string';
import meta from '@dxbmark/icons/metadata';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
const react = renderToStaticMarkup(h('div', null, h(IconHome, { size: 24 }), h(IconServerCog, { variant: 'duotone', title: 'Server' })));
if ((react.match(/<svg/g) || []).length !== 2 || !react.includes('<title>Server</title>')) throw new Error('react render: ' + react.slice(0, 120));
const svg = toSvg(iconHome, { size: 32, variant: 'duotone', title: 'Home' });
if (!svg.startsWith('<svg') || !svg.includes('<title>Home</title>')) throw new Error('svg-string: ' + svg.slice(0, 120));
if (meta.counts.outline !== meta.icons.length) throw new Error('metadata counts');
console.log('esm ok', meta.counts.outline, 'outline icons');
`,
);
fs.writeFileSync(
  path.join(dir, 'cjs.cjs'),
  `// The package is ESM-only. Node.js 22.12+ (and Bun) can require() an ES module without top-level await.
const { toSvg } = require('@dxbmark/icons/svg-string');
const { iconHome } = require('@dxbmark/icons/data');
const out = toSvg(iconHome, { size: 24 });
if (!out.startsWith('<svg')) throw new Error('require(esm) output');
console.log('require(esm) ok');
`,
);
fs.writeFileSync(
  path.join(dir, 'files.mjs'),
  `import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire(import.meta.url);
const svg = require.resolve('@dxbmark/icons/svg/outline/home.svg');
const css = require.resolve('@dxbmark/icons/tokens.css');
if (!fs.readFileSync(svg, 'utf8').includes('<svg')) throw new Error('svg asset');
if (!fs.readFileSync(css, 'utf8').includes('--')) throw new Error('tokens.css');
console.log('assets ok');
`,
);
fs.writeFileSync(
  path.join(dir, 'types.tsx'),
  `import type { ComponentProps } from 'react';
import { IconHome, IconServerCog, type IconProps, type Variant } from '@dxbmark/icons';
import { toSvg } from '@dxbmark/icons/svg-string';
import { iconHome } from '@dxbmark/icons/data';
const base: IconProps = { size: 24, title: 'Home' };
const variant: Variant = 'duotone';
export const el = <IconHome {...base} variant={variant} />;
export const s: string = toSvg(iconHome, { size: 16 });
// @ts-expect-error: variant is a closed union of the icon's own variants
export const bad: ComponentProps<typeof IconServerCog> = { variant: 'neon' };
`,
);
fs.writeFileSync(
  path.join(dir, 'tsconfig.json'),
  JSON.stringify(
    {
      compilerOptions: {
        strict: true,
        noEmit: true,
        jsx: 'react-jsx',
        module: 'nodenext',
        moduleResolution: 'nodenext',
        target: 'es2022',
        skipLibCheck: false,
        types: [],
      },
      files: ['types.tsx'],
    },
    null,
    2,
  ),
);
const deps = [dep, 'react@19.3.1', 'react-dom@19.3.1', '@types/react@19.3.3', 'typescript@5.9.3'];
const versionOf = () => pmRun(['--version']);
record('tool version', true, versionOf());
if (pm === 'yarn-pnp') {
  // Modern Yarn with Plug'n'Play: no node_modules, resolution through .pnp.cjs.
  fs.writeFileSync(path.join(dir, 'yarn.lock'), '');
  fs.writeFileSync(
    path.join(dir, '.yarnrc.yml'),
    'nodeLinker: pnp\nenableTelemetry: false\nenableScripts: false\ntsEnableAutoTypes: false\npnpMode: strict\n',
  );
}
attempt('install', () => {
  const args = {
    npm: ['install', '--no-audit', '--no-fund', '--ignore-scripts', ...deps],
    pnpm: ['add', '--ignore-scripts', ...deps],
    'yarn-classic': ['add', '--ignore-scripts', '--non-interactive', ...deps],
    'yarn-pnp': ['add', ...deps],
    bun: ['add', '--ignore-scripts', ...deps],
  }[pm];
  pmRun(args, { env: { YARN_ENABLE_IMMUTABLE_INSTALLS: 'false' } });
  return pm === 'yarn-pnp'
    ? fs.existsSync(path.join(dir, '.pnp.cjs')) && !fs.existsSync(path.join(dir, 'node_modules'))
      ? 'Plug-n-Play (.pnp.cjs, no node_modules)'
      : 'not PnP'
    : 'node_modules';
});
const installed = () => {
  const out =
    pm === 'yarn-pnp'
      ? pmRun(['node', '-e', "console.log(require('@dxbmark/icons/package.json').version)"])
      : run('node', ['-e', "console.log(require('@dxbmark/icons/package.json').version)"]);
  return out;
};
attempt('resolved version', installed);
const node = (file) => (pm === 'yarn-pnp' ? pmRun(['node', file]) : run('node', [file]));
attempt('ESM imports, React render, subpaths (Node.js)', () => node('esm.mjs'));
attempt('require() of the ESM build (Node.js)', () => node('cjs.cjs'));
attempt('asset subpaths: svg/*, tokens.css (Node.js)', () => node('files.mjs'));
attempt('TypeScript declarations (tsc --noEmit, NodeNext)', () =>
  pm === 'yarn-pnp'
    ? pmRun(['tsc', '-p', '.']) || 'clean'
    : run('node', ['node_modules/typescript/bin/tsc', '-p', '.']) || 'clean',
);
if (pm === 'bun') {
  // Bun runtime, separate from Bun as a package manager.
  attempt('Bun runtime: ESM imports and React render', () => pmRun(['esm.mjs']));
  attempt('Bun runtime: require()', () => pmRun(['cjs.cjs']));
}
const out = process.env.SMOKE_OUT;
if (out) fs.appendFileSync(out, results.map((r) => JSON.stringify(r)).join('\n') + '\n');
process.exit(results.every((r) => r.ok) ? 0 : 1);
