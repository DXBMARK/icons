// Generates Iconify JSON sets from the generated SVG files, using @iconify/tools.
import fs from 'node:fs';
import { importDirectory, cleanupSVG, runSVGO } from '@iconify/tools';
fs.mkdirSync('package/dist/iconify', { recursive: true });
for (const [dir, prefix, file] of [
  ['outline', 'tabler', 'tabler-outline'],
  ['filled', 'tabler-filled', 'tabler-filled'],
]) {
  const set = await importDirectory(`package/dist/svg/${dir}`, { prefix });
  await set.forEach(async (name) => {
    const svg = set.toSVG(name);
    cleanupSVG(svg);
    runSVGO(svg);
    set.fromSVG(name, svg);
  });
  const data = set.export();
  // Fixed timestamp so that two builds of the same commit give a byte-identical tarball.
  data.lastModified = Number(process.env.SOURCE_DATE_EPOCH) || 1796860800; // 10 December 2026 00:00 UTC
  fs.writeFileSync(`package/dist/iconify/${file}.json`, JSON.stringify(data));
  console.log(file, set.count());
}
