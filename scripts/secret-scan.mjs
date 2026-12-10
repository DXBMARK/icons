// Secret scan of every tracked file (git ls-files), with no extra tools. CI also runs Gitleaks (see docs/security-and-dependency-audit.md).
// Exits 1 on a finding and prints the file and line, never the matched value.
import { execSync } from 'node:child_process';
import fs from 'node:fs';

const RULES = [
  ['private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['AWS access key', /\b(AKIA|ASIA)[0-9A-Z]{16}\b/],
  ['GitHub token', /\b(gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{50,})\b/],
  ['npm token', /\bnpm_[A-Za-z0-9]{36}\b/],
  ['Slack token', /\bxox[abpors]-[A-Za-z0-9-]{10,}\b/],
  ['Stripe secret key', /\b(sk|rk)_live_[A-Za-z0-9]{20,}\b/],
  ['Google API key', /\bAIza[0-9A-Za-z_-]{35}\b/],
  ['generic secret assignment', /\b(api[_-]?key|secret|passw(or)?d|token)\b\s*[:=]\s*['"][^'"\s]{12,}['"]/i],
  ['private network address', /\b192\.168\.\d{1,3}\.\d{1,3}\b/],
  ['internal admin host', /\bops\.dxbmark\.com\b/i],
];
const files = execSync('git ls-files', { encoding: 'utf8' })
  .split('\n')
  .filter(Boolean)
  .filter(
    (f) =>
      !f.startsWith('tests/visual/baseline/') &&
      !/\.(png|woff2?|ico|tgz|zip)$/.test(f) &&
      f !== 'scripts/secret-scan.mjs',
  );
const hits = [];
for (const f of files) {
  if (!fs.existsSync(f)) continue;
  const lines = fs.readFileSync(f, 'utf8').split('\n');
  lines.forEach((l, i) => {
    for (const [why, re] of RULES) if (re.test(l)) hits.push(`${f}:${i + 1} ${why}`);
  });
}
if (hits.length) {
  console.error('Secret scan: ' + hits.length + ' finding(s)\n' + hits.join('\n'));
  process.exit(1);
}
console.log(`Secret scan: ${files.length} tracked files, no findings`);
