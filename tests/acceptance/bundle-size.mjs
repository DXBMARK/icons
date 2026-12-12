// Measures minified + gzipped bundle size per scenario with esbuild (React kept external, like an app that already ships React).
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import fs from 'node:fs';
import zlib from 'node:zlib';
import path from 'node:path';
const dir = path.dirname(fileURLToPath(new URL(import.meta.url)));
const LUC = {
  IconServer: 'Server',
  IconCloud: 'Cloud',
  IconDatabase: 'Database',
  IconSettings: 'Settings',
  IconUsers: 'Users',
  IconMail: 'Mail',
  IconLock: 'Lock',
  IconSearch: 'Search',
  IconHome: 'House',
  IconBell: 'Bell',
  IconLayoutDashboard: 'LayoutDashboard',
  IconChartBar: 'ChartBar',
  IconLogout: 'LogOut',
  IconUser: 'User',
  IconCalendar: 'Calendar',
  IconFileText: 'FileText',
  IconDownload: 'Download',
  IconUpload: 'Upload',
  IconFilter: 'Filter',
  IconPlus: 'Plus',
  IconTrash: 'Trash',
  IconEdit: 'Pencil',
  IconEye: 'Eye',
  IconChevronDown: 'ChevronDown',
  IconChevronRight: 'ChevronRight',
  IconCheck: 'Check',
  IconX: 'X',
  IconAlertCircle: 'CircleAlert',
  IconInfoCircle: 'Info',
  IconRefresh: 'RefreshCw',
};
const pkgs = {
  '@dxbmark/icons': (s) => s,
  '@tabler/icons-react': (s) => s,
  'lucide-react': (s) => s.replace(/Icon[A-Za-z0-9]+/g, (m) => LUC[m] || m),
};
const rows = [];
for (const [pkg, tx] of Object.entries(pkgs))
  for (const sc of ['single', 'ten', 'twentyfive', 'dashboard', 'all']) {
    const src = tx(fs.readFileSync(path.join(dir, `b-${sc}.jsx`), 'utf8')).replaceAll("'PKG'", `'${pkg}'`);
    const r = await build({
      stdin: { contents: src, loader: 'jsx', resolveDir: process.cwd() },
      bundle: true,
      minify: true,
      format: 'esm',
      write: false,
      external: ['react', 'react/jsx-runtime'],
      logLevel: 'silent',
      define: { 'process.env.NODE_ENV': '"production"' },
    });
    const code = r.outputFiles[0].contents;
    rows.push({ pkg, scenario: sc, minBytes: code.length, gzipBytes: zlib.gzipSync(code).length });
  }
console.log(JSON.stringify(rows));
// Framework-free: one icon as an SVG string (data + core renderer, no React)
{
  const src = `import { iconServerCog, toSvg } from '@dxbmark/icons/data'; console.log(toSvg(iconServerCog, { variant: 'duotone' }));`;
  const r = await build({
    stdin: { contents: src, loader: 'js', resolveDir: process.cwd() },
    bundle: true,
    minify: true,
    format: 'esm',
    write: false,
    logLevel: 'silent',
  });
  const code = r.outputFiles[0].contents;
  console.error(
    JSON.stringify({
      pkg: '@dxbmark/icons/data (no React)',
      scenario: 'single',
      minBytes: code.length,
      gzipBytes: zlib.gzipSync(code).length,
    }),
  );
}
