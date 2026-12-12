import meta from '@dxbmark/icons/metadata';
const rows = [
  ['React / Next.js', '@dxbmark/icons', 'Native, tested (SSR, Next.js 16.5 production build, TypeScript)'],
  ['Vue / Nuxt', '@dxbmark/icons/vue', 'Native, tested (Vue SSR, Nuxt 4.7 static generation)'],
  ['Svelte 5', '@dxbmark/icons/svelte', 'Native, tested (compile + SSR)'],
  ['SolidJS', '@dxbmark/icons/solid', 'Native, tested (SSR compile)'],
  ['Preact', '@dxbmark/icons/preact', 'Native, tested (render-to-string)'],
  ['Astro', '@dxbmark/icons/astro', 'Native, tested (Astro 7.4 production build)'],
  ['Angular', '@dxbmark/icons/element', 'Web Component, tested (Angular 22.3 production build). No native component'],
  ['Web Component', '@dxbmark/icons/element', 'Native, tested in jsdom and in the Angular build'],
  ['React Native', '@dxbmark/icons/react-native', 'Experimental: not tested on a device'],
  [
    'HTML, PHP, WordPress, Laravel',
    '@dxbmark/icons/svg/*, sprite/*',
    'Framework-independent files, no JavaScript needed',
  ],
  ['UltimaPress', '@dxbmark/icons/svg/*, sprite/*', 'Generic SVG files. Not tested in UltimaPress'],
];
export default { title: 'Guides/Framework support' };
export const Matrix = {
  render: () => (
    <table style={{ font: '14px Inter,sans-serif', borderCollapse: 'collapse' }}>
      <thead>
        <tr>
          {['Framework', 'Import', 'Status'].map((h) => (
            <th key={h} style={{ textAlign: 'left', borderBottom: '1px solid #ccd', padding: 8 }}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r[0]}>
            {r.map((c, i) => (
              <td key={i} style={{ borderBottom: '1px solid #eef', padding: 8 }}>
                {i === 1 ? <code>{c}</code> : c}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  ),
};
export const Counts = {
  render: () => <pre style={{ font: '13px ui-monospace,monospace' }}>{JSON.stringify(meta.counts, null, 2)}</pre>,
};
const contacts = [
  ['Questions, bugs, icon requests', 'GitHub Issues or support@dxbmark.com'],
  ['Security issues', 'GitHub Private Vulnerability Reporting, or support@dxbmark.com. Never in public issues.'],
  ['Code of Conduct', 'support@dxbmark.com'],
  ['General enquiries about DXBMARK LLC', 'info@dxbmark.com'],
];
export const Support = {
  render: () => (
    <table style={{ font: '14px Inter,sans-serif', borderCollapse: 'collapse' }}>
      <tbody>
        {contacts.map((r) => (
          <tr key={r[0]}>
            {r.map((c, i) => (
              <td key={i} style={{ borderBottom: '1px solid #eef', padding: 8, fontWeight: i ? 400 : 600 }}>
                {c}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  ),
};
