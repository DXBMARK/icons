// Fails the release if anything that must be settled before publication is still open.
// Run: node scripts/check-release-readiness.mjs
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';

const ROOT = process.cwd();
const SKIP = new Set(['node_modules', '.git', 'site', 'site-dist', '.changeset', 'storybook-static', 'explorer-out']);
const SKIP_PATHS = ['package/dist', 'docs/evidence'];
const TEXT = new Set(['.md', '.yml', '.yaml', '.json', '.mjs', '.js', '.ts', '.tsx', '.html', '.css', '']);
const RULES = [
  [/RELEASE-CHECK/, 'open release check'],
  [/TO BE CONFIRMED/i, 'unconfirmed placeholder'],
  [/\b(Signature collection|Signature Icons|Interlock|Precision Line|Concept C|S1|S2)\b/, 'rejected design direction'],
  [/⟨pending⟩|\*\*Draft\.\*\*/, 'README built in draft mode or with a missing figure'],
];
const problems = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (SKIP.has(name) || name.endsWith('-lock.json') || SKIP_PATHS.some((x) => p.slice(ROOT.length + 1) === x))
      continue;
    const s = statSync(p);
    if (s.isDirectory()) {
      walk(p);
      continue;
    }
    if (!TEXT.has(extname(name)) || name === 'check-release-readiness.mjs' || name === 'build-readme.mjs') continue;
    const lines = readFileSync(p, 'utf8').split('\n');
    lines.forEach((line, i) => {
      for (const [re, why] of RULES) {
        if (!re.test(line)) continue;
        // Guard code that tests for the rejected names (a regex alternation) is allowed.
        if (why === 'rejected design direction' && /\/[^/\n]*\|[^/\n]*\//.test(line)) continue;
        problems.push(`${p.slice(ROOT.length + 1)}:${i + 1} ${why}`);
      }
    });
  }
})(ROOT);

const pkgPath = join(ROOT, 'package/package.json');
if (existsSync(pkgPath)) {
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
  if (pkg.repository?.url !== 'git+https://github.com/DXBMARK/icons.git')
    problems.push(
      'package/package.json: repository.url must be git+https://github.com/DXBMARK/icons.git for Trusted Publishing',
    );
}
if (problems.length) {
  console.error('Release readiness: ' + problems.length + ' item(s) open\n' + problems.join('\n'));
  process.exit(1);
}
console.log('Release readiness: no open items');
