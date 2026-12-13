// Builds README.md from README.template.md using the package build and its test results.
// node scripts/readme-assets/build-readme.mjs --dist package/dist --tgz package/x.tgz \
//   --bundle tests/acceptance/bundle-results.json --facts release-facts.json [--draft]
// Without --draft, any missing figure stops the build, so a release README never guesses.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, basename } from 'node:path';
import { execFileSync } from 'node:child_process';
import { releaseStatus, readRecord } from '../lib/release-info.mjs';

const args = Object.fromEntries(
  process.argv
    .slice(2)
    .reduce(
      (a, v, i, all) =>
        v.startsWith('--')
          ? [...a, [v.slice(2), all[i + 1]?.startsWith('--') || all[i + 1] === undefined ? true : all[i + 1]]]
          : a,
      [],
    ),
);
const DRAFT = Boolean(args.draft);
const ROOT = process.cwd();
const fmt = (n) => Number(n).toLocaleString('en-GB');
const bytes = (b) => (b < 1e6 ? `${fmt(b)} B` : `${(b / 1e6).toFixed(1)} MB`); // decimal units, as npm reports them
const missing = [];
const need = (key, v) => {
  if (v === undefined || v === null || v === '') {
    missing.push(key);
    return '⟨pending⟩';
  }
  return v;
};

const meta = JSON.parse(readFileSync(join(args.dist, 'metadata/icons.json'), 'utf8'));
const facts = args.facts ? JSON.parse(readFileSync(args.facts, 'utf8')) : {};
const count = (d) =>
  readdirSync(d).reduce((n, f) => n + (statSync(join(d, f)).isDirectory() ? count(join(d, f)) : 1), 0);
const indexSrc = readFileSync(join(args.dist, 'esm/index.js'), 'utf8');
const components = meta.counts.reactComponents ?? (indexSrc.match(/export\s*\{\s*default as /g) || []).length;

let packed, unpacked;
if (args.tgz) {
  packed = statSync(args.tgz).size;
  const list = execFileSync('tar', ['-tvzf', args.tgz], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  unpacked = list
    .split('\n')
    .filter(Boolean)
    .reduce((s, l) => s + Number(l.trim().split(/\s+/)[2] || 0), 0);
}
const bundleRaw = args.bundle ? JSON.parse(readFileSync(args.bundle, 'utf8')) : [];
const bundle = Array.isArray(bundleRaw) ? bundleRaw : bundleRaw.rows || [];
const b = (pkg, scenario) => {
  const r = bundle.find((x) => x.pkg === pkg && x.scenario === scenario);
  return need(`bundle.${pkg}.${scenario}`, r && bytes(r.gzipBytes));
};

const CORE_CATS = facts.coreCategories;
const coreTable = CORE_CATS
  ? [
      '| Category | Components |',
      '| --- | --- |',
      ...CORE_CATS.map(([cat, names]) => `| ${cat} | ${names.map((n) => '`' + n + '`').join(', ')} |`),
    ].join('\n')
  : need('coreCategories', undefined);
const fw = facts.frameworks;
const fwTable = fw
  ? [
      '| Framework | Import | Status |',
      '| --- | --- | --- |',
      ...fw.map((f) => `| ${f.name} | \`${f.entry}\` | ${f.status} |`),
    ].join('\n')
  : need('frameworks', undefined);
const lmap = Array.isArray(meta.lucide) ? meta.lucide : null;
const lu = lmap
  ? {
      total: lmap.length,
      ...['exact', 'semantic', 'approximate', 'custom'].reduce(
        (o, k) => ({ ...o, [k]: lmap.filter((x) => x.match === k).length }),
        {},
      ),
    }
  : facts.lucide;
const du = meta.duotone || facts.duotone || {};
const T = {
  site: need('siteUrl', facts.siteUrl),
  upstream: `${meta.upstream.version}`,
  outline: fmt(meta.counts.outline),
  filled: fmt(meta.counts.filled),
  core: fmt(meta.counts.dxbmarkCore),
  aliases: fmt(meta.counts.aliases),
  trademark: fmt(meta.counts.trademarkIcons),
  components: fmt(components),
  svgFiles: fmt(count(join(args.dist, 'svg'))),
  'tgz.packed': need('tgz', packed && bytes(packed)),
  'tgz.unpacked': need('tgz', unpacked && bytes(unpacked)),
  'duotone.eligible': need('duotone.eligible', du.eligible !== undefined ? fmt(du.eligible) : undefined),
  'duotone.two': need('duotone.two', du.twoColour !== undefined ? fmt(du.twoColour) : undefined),
  'duotone.tint': need('duotone.tint', du.tintOnly !== undefined ? fmt(du.tintOnly) : undefined),
  'duotone.single': need(
    'duotone.single',
    du.singleColourAlternative !== undefined ? fmt(du.singleColourAlternative) : undefined,
  ),
  'lucide.names': need(
    'lucide.names',
    meta.counts.lucideNames !== undefined ? fmt(meta.counts.lucideNames) : undefined,
  ),
  'tested.node': need('tested.node', facts.tested?.node),
  'tested.typescript': need('tested.typescript', facts.tested?.typescript),
  'tested.frameworks': need('tested.frameworks', facts.tested?.frameworks),
  'frameworks.table': fwTable,
  'core.table': coreTable,
  'lucide.total': need('lucide', lu && fmt(lu.total)),
  'lucide.breakdown': need(
    'lucide',
    lu &&
      `${lu.exact} exact matches, ${lu.semantic} with the same meaning, ${lu.approximate} close approximations and ${lu.custom} DXBMARK replacement${lu.custom === 1 ? '' : 's'}`,
  ),
  'bundle.dx.1': b('@dxbmark/icons', 'single'),
  'bundle.dx.10': b('@dxbmark/icons', 'ten'),
  'bundle.dx.25': b('@dxbmark/icons', bundle.some((x) => x.scenario === 'twentyfive') ? 'twentyfive' : 'dashboard'),
  'bundle.tabler.1': b('@tabler/icons-react', 'single'),
  'bundle.tabler.10': b('@tabler/icons-react', 'ten'),
  'bundle.tabler.25': b(
    '@tabler/icons-react',
    bundle.some((x) => x.scenario === 'twentyfive') ? 'twentyfive' : 'dashboard',
  ),
  'bundle.lucide.1': b('lucide-react', 'single'),
  'bundle.lucide.10': b('lucide-react', 'ten'),
  'bundle.lucide.25': b('lucide-react', bundle.some((x) => x.scenario === 'twentyfive') ? 'twentyfive' : 'dashboard'),
  'bundle.file': need('bundle', args.bundle && basename(args.bundle)),
  // npm badge: the live npm badge, which always shows what npm serves now, as soon as the verified registry
  // record (scripts/lib/release-info.mjs) confirms that any version of the package is on npm. A README built for
  // the next version, and so packed into its tarball before that version is published, then still shows the
  // live badge, never a fixed version or a publication status. Before the first publication only: a plain
  // version badge that claims nothing about npm.
  'badge.npm': (() => {
    const v = JSON.parse(readFileSync(join(ROOT, 'package/package.json'), 'utf8')).version;
    const record = readRecord(ROOT);
    const onNpm = releaseStatus(record, record && record.version).state === 'published';
    if (!onNpm) {
      const label = v.includes('-') ? 'release_candidate' : 'version';
      const alt = v.includes('-') ? `Release candidate ${v}` : `Version ${v}`;
      return `<a href="https://github.com/DXBMARK/icons/blob/main/CHANGELOG.md"><img alt="${alt}" src="https://img.shields.io/badge/${label}-${v.replace(/-/g, '--')}-5B6B85?labelColor=0A1F46"></a>`;
    }
    return `<a href="https://www.npmjs.com/package/@dxbmark/icons"><img alt="npm version" src="https://img.shields.io/npm/v/@dxbmark/icons?color=F97E1B&labelColor=0A1F46&label=npm"></a>`;
  })(),
  roadmap: need('roadmap', facts.roadmap && facts.roadmap.map((r) => `- ${r}`).join('\n')),
};
let out = readFileSync(join(ROOT, 'README.template.md'), 'utf8')
  .replace(
    /^<!--[\s\S]*?-->\n\n/,
    '<!-- Generated from README.template.md by scripts/readme-assets/build-readme.mjs. Do not edit by hand. -->\n\n',
  )
  .replace(/\{\{([a-z0-9.]+)\}\}/gi, (_, k) => (k in T ? T[k] : (missing.push(k), '⟨pending⟩')));
const unique = [...new Set(missing)];
if (unique.length && !DRAFT) {
  console.error('Missing figures: ' + unique.join(', '));
  process.exit(1);
}
if (DRAFT)
  out = out.replace(
    '\n\n<p align="center">',
    `\n\n> **Draft.** Figures come from a development build${unique.length ? `. Pending: ${unique.join(', ')}` : ''}.\n\n<p align="center">`,
  );
writeFileSync(join(ROOT, 'README.md'), out);
// npm renders the README without the repository around it: make every relative link and image absolute.
const REPO = 'https://github.com/DXBMARK/icons/blob/main/';
const RAW = 'https://raw.githubusercontent.com/DXBMARK/icons/main/';
const abs = (u, base) => (/^(https?:|mailto:|#)/.test(u) ? u : base + u.replace(/^\.\//, ''));
const npmOut = out
  .replace(/<picture>\s*<source[^>]*>\s*(<img[^>]*>)\s*<\/picture>/g, '$1')
  .replace(/(src|srcset)="([^"]+)"/g, (_, a, u) => `${a}="${abs(u, RAW)}"`)
  .replace(/href="([^"]+)"/g, (_, u) => `href="${abs(u, REPO)}"`)
  .replace(/\]\(([^)\s]+)\)/g, (_, u) => `](${abs(u, REPO)})`);
writeFileSync(join(ROOT, 'package', 'README.md'), npmOut);
console.log(
  `README.md and package/README.md written${DRAFT ? ' (draft)' : ''}. Pending: ${unique.join(', ') || 'none'}`,
);
