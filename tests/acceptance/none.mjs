// Framework-free consumer: tarball only, no React or other framework installed.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { iconHome, iconFilePlus, iconDxCloudInfrastructure, toSvg, variantsOf } from '@dxbmark/icons/data';
import { toSvg as toSvg2 } from '@dxbmark/icons/svg-string';
import meta from '@dxbmark/icons/metadata';
import { tokens } from '@dxbmark/icons/tokens';
const require = createRequire(import.meta.url);
const res = [];
const ok = (n, p) => {
  res.push(p);
  console.log(p ? 'PASS' : 'FAIL', n);
};
ok('react not installed', !fs.existsSync('node_modules/react'));
ok('toSvg outline', toSvg(iconHome).startsWith('<svg xmlns="http://www.w3.org/2000/svg"'));
ok('toSvg duotone', toSvg(iconFilePlus, { variant: 'duotone' }).includes('#F97E1B') && toSvg2 === toSvg);
ok(
  'variantsOf',
  variantsOf(iconDxCloudInfrastructure).slice(0, 2).join() === 'outline,duotone' &&
    variantsOf(iconHome).join() === 'outline,duotone',
);
ok('title escaped', toSvg(iconHome, { title: '<x>&' }).includes('<title>&lt;x&gt;&amp;</title>'));
const svgDir = (d) =>
  fs.readdirSync(path.join(path.dirname(require.resolve('@dxbmark/icons/package.json')), 'dist/svg', d)).length;
ok(
  'svg file counts 5543 / 1373 / 5155 / 72',
  svgDir('outline') === 5543 && svgDir('filled') === 1373 && svgDir('duotone') === 5155 && svgDir('dxbmark') === 72,
);
const spr = fs.readFileSync(require.resolve('@dxbmark/icons/sprite/dxbmark.svg'), 'utf8');
ok('dxbmark sprite 36 symbols', (spr.match(/<symbol /g) || []).length === 36);
const dspr = fs.readFileSync(require.resolve('@dxbmark/icons/sprite/tabler-duotone.svg'), 'utf8');
ok('duotone sprite 5155 symbols', (dspr.match(/<symbol /g) || []).length === 5155);
const ic = JSON.parse(fs.readFileSync(require.resolve('@dxbmark/icons/iconify/tabler-outline.json'), 'utf8'));
ok('iconify outline 5543', Object.keys(ic.icons).length === 5543);
ok('metadata + tokens', meta.counts.upstreamTotal === 6916 && tokens.colour.navy === '#0A1F46');
const css = fs.readFileSync(require.resolve('@dxbmark/icons/tokens.css'), 'utf8');
ok('tokens.css', css.includes('--dx-secondary'));
const f = res.filter((x) => !x).length;
console.log(`\n${res.length - f}/${res.length} passed`);
process.exit(f ? 1 : 0);
