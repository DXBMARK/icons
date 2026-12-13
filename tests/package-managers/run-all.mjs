// Runs tests/package-managers/smoke.mjs for npm, pnpm, Yarn Classic, Yarn (Plug'n'Play) and Bun, with the pinned
// tools in tests/package-managers/tools (npm ci --ignore-scripts there first). Prints a Markdown matrix.
//   node tests/package-managers/run-all.mjs <spec> [out.md]
// spec: "@dxbmark/icons@1.0.0" for the published package, or a packed .tgz for a candidate build.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const T = path.join(HERE, 'tools/node_modules');
const [spec = '@dxbmark/icons@1.0.0', md] = process.argv.slice(2);
const bunBin = path.join(T, `@oven/bun-${process.platform}-${process.arch === 'x64' ? 'x64' : process.arch}/bin/bun`);
const env = {
  ...process.env,
  SMOKE_PNPM: `${process.execPath} ${path.join(T, 'pnpm/bin/pnpm.mjs')}`,
  SMOKE_YARN_CLASSIC: `${process.execPath} ${path.join(T, 'yarn/bin/yarn.js')}`,
  SMOKE_YARN_BERRY: `${process.execPath} ${path.join(T, '@yarnpkg/cli-dist/bin/yarn.js')}`,
  SMOKE_BUN: bunBin,
  SMOKE_OUT: path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'dxi-pm-')), 'results.jsonl'),
};
const PMS = ['npm', 'pnpm', 'yarn-classic', 'yarn-pnp', 'bun'];
let failed = false;
for (const pm of PMS) {
  const r = spawnSync(process.execPath, [path.join(HERE, 'smoke.mjs'), pm, spec], { env, stdio: 'inherit' });
  if (r.status !== 0) failed = true;
}
const rows = fs
  .readFileSync(env.SMOKE_OUT, 'utf8')
  .trim()
  .split('\n')
  .map((l) => JSON.parse(l));
const checks = [...new Set(rows.map((r) => r.check))].filter((c) => c !== 'tool version');
const NAMES = {
  npm: 'npm',
  pnpm: 'pnpm',
  'yarn-classic': 'Yarn Classic',
  'yarn-pnp': "Yarn (Plug'n'Play)",
  bun: 'Bun',
};
const cell = (pm, c) => {
  const r = rows.find((x) => x.pm === pm && x.check === c);
  return !r ? 'n/a' : r.ok ? 'pass' : 'FAIL';
};
const version = (pm) => rows.find((x) => x.pm === pm && x.check === 'tool version')?.detail || '?';
let out = `Package: ${spec}. Node.js ${process.version}.\n\n| Check | ${PMS.map((p) => `${NAMES[p]} ${version(p)}`).join(' | ')} |\n|---|${PMS.map(() => '---').join('|')}|\n`;
for (const c of checks) out += `| ${c} | ${PMS.map((p) => cell(p, c)).join(' | ')} |\n`;
console.log('\n' + out);
if (md) fs.writeFileSync(md, out);
if (process.env.GITHUB_STEP_SUMMARY)
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, '### Package managers\n\n' + out);
process.exit(failed ? 1 : 0);
