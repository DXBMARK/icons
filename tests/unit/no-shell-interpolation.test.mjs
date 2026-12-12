// Regression guard for CodeQL alert 5 (run 48945890228): no repository script may build a shell
// command from a template string or concatenation. Commands with variable parts use execFileSync or
// spawn with an argument array, so no shell parses file names or paths.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(fileURLToPath(new URL('../..', import.meta.url)));
const walk = (dir) =>
  fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => {
    const rel = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === 'node_modules' ? [] : walk(rel);
    return /\.(mjs|js|cjs)$/.test(e.name) ? [rel] : [];
  });
const files = ['scripts', 'tests', 'explorer'].filter((d) => fs.existsSync(path.join(ROOT, d))).flatMap(walk);

describe('child processes', () => {
  it('found the repository scripts', () => {
    expect(files.length).toBeGreaterThan(10);
  });
  it.each(files)('%s passes no interpolated command to a shell', (f) => {
    const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
    // exec/execSync always use a shell: their command must be a plain string literal.
    expect(src).not.toMatch(/\bexec(Sync)?\(\s*`[^`]*\$\{/);
    expect(src).not.toMatch(/\bexec(Sync)?\(\s*['"][^'"]*['"]\s*\+/);
    // spawn/execFile must not opt into a shell.
    expect(src).not.toMatch(/\b(spawn|spawnSync|execFile|execFileSync)\([^)]*shell:\s*true/);
  });
  it('reads the package tarball without a shell', () => {
    const src = fs.readFileSync(path.join(ROOT, 'scripts/reports.mjs'), 'utf8');
    expect(src).toMatch(/execFileSync\('tar', \['-tvzf', /);
    expect(src).not.toMatch(/\bexecSync\b/);
  });
});
