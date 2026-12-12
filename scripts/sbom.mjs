// Software Bill of Materials (CycloneDX 1.5), with no extra tools:
//  - docs/reports/sbom-package.cdx.json: the npm package. It has no runtime dependencies, and the Tabler Icons artwork it embeds is listed.
//  - docs/reports/sbom-toolchain.cdx.json: every build and test dependency, from `npm sbom` (npm 10+).
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { npmPurl } from './lib/encoding.mjs';

const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const OUT = path.join(ROOT, 'docs/reports');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package/package.json'), 'utf8'));
const tabler = JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules/@tabler/icons/package.json'), 'utf8'));
if (Object.keys(pkg.dependencies || {}).length)
  throw new Error('The package has runtime dependencies: list them in the SBOM');
const purl = npmPurl;
const bom = {
  $schema: 'http://cyclonedx.org/schema/bom-1.5.schema.json',
  bomFormat: 'CycloneDX',
  specVersion: '1.5',
  serialNumber: `urn:uuid:${randomUUID()}`,
  version: 1,
  metadata: {
    timestamp: new Date().toISOString(),
    tools: { components: [{ type: 'application', name: 'scripts/sbom.mjs', group: 'dxbmark' }] },
    component: {
      type: 'library',
      'bom-ref': purl(pkg.name, pkg.version),
      name: pkg.name,
      version: pkg.version,
      purl: purl(pkg.name, pkg.version),
      licenses: [{ license: { id: 'MIT' } }],
      supplier: { name: 'DXBMARK LLC', url: ['https://www.dxbmark.com'] },
      externalReferences: [{ type: 'vcs', url: 'https://github.com/DXBMARK/icons' }],
    },
  },
  components: [
    {
      type: 'library',
      'bom-ref': purl('@tabler/icons', tabler.version),
      name: '@tabler/icons',
      version: tabler.version,
      purl: purl('@tabler/icons', tabler.version),
      licenses: [{ license: { id: 'MIT' } }],
      copyright: 'Copyright (c) 2020-2026 Paweł Kuna',
      scope: 'required',
      description: 'Icon geometry embedded at build time. Not a runtime dependency.',
    },
  ],
  dependencies: [{ ref: purl(pkg.name, pkg.version), dependsOn: [purl('@tabler/icons', tabler.version)] }],
};
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'sbom-package.cdx.json'), JSON.stringify(bom, null, 2) + '\n');
const tool = execSync('npm sbom --sbom-format cyclonedx', { cwd: ROOT, maxBuffer: 64 * 1024 * 1024 }).toString();
fs.writeFileSync(path.join(OUT, 'sbom-toolchain.cdx.json'), tool);
console.log('SBOM: package 1 embedded component, toolchain', JSON.parse(tool).components.length, 'components');
