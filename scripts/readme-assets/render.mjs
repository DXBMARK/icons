// Renders the README and social images for @dxbmark/icons from a built package.
// Usage: node scripts/readme-assets/render.mjs <path-to-package-dist> <output-dir>
// Every icon drawn here is read from the package's own dist/svg files, so the
// images always show the artwork that ships. Text uses Inter (SIL OFL 1.1).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';

const DIST = process.argv[2];
const OUT = process.argv[3];
if (!DIST || !OUT) throw new Error('Usage: render.mjs <dist> <out>');
mkdirSync(OUT, { recursive: true });

const meta = JSON.parse(readFileSync(join(DIST, 'metadata/icons.json'), 'utf8'));
const DU = meta.duotone; // eligible, twoColour, tintOnly, singleColourAlternative
const C = meta.counts; // outline, filled, total, aliases, dxbmarkCore, trademarkIcons
const fmt = (n) => n.toLocaleString('en-GB');

const NAVY = '#0A1F46';
const ORANGE = '#F97E1B';
const THEMES = {
  light: {
    bg: '#FFFFFF',
    panel: '#F4F6FA',
    line: '#E3E8F0',
    ink: NAVY,
    muted: '#5B6B85',
    primary: NAVY,
    secondary: ORANGE,
    tile: '#FFFFFF',
  },
  dark: {
    bg: '#071630',
    panel: '#0D2552',
    line: '#1C3768',
    ink: '#FFFFFF',
    muted: '#A9B6CC',
    primary: '#FFFFFF',
    secondary: ORANGE,
    tile: '#0A1F46',
  },
};
const FONT = 'Inter';

// ---- icon helpers -------------------------------------------------------
const inner = (svg) => svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
const outlineSrc = (name) => readFileSync(join(DIST, 'svg/outline', `${name}.svg`), 'utf8');
const coreSrc = (slug, variant) => readFileSync(join(DIST, 'svg/dxbmark', `dx-${slug}.${variant}.svg`), 'utf8');
const hasOutline = (name) => existsSync(join(DIST, 'svg/outline', `${name}.svg`));

function outline(name, x, y, size, color, sw = 2) {
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${inner(outlineSrc(name))}</svg>`;
}
function duo(slug, x, y, size, primary, secondary, sw = 2) {
  const body = inner(coreSrc(slug, 'duotone'))
    .replaceAll('var(--dx-primary, #0A1F46)', primary)
    .replaceAll('var(--dx-secondary, #F97E1B)', secondary);
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${primary}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}
const hasDuo = (name) => existsSync(join(DIST, 'svg/duotone', `${name}.svg`));
function tduo(name, x, y, size, primary, secondary, sw = 2) {
  const body = inner(readFileSync(join(DIST, 'svg/duotone', `${name}.svg`), 'utf8'))
    .replaceAll('var(--dx-primary, #0A1F46)', primary)
    .replaceAll('var(--dx-secondary, #F97E1B)', secondary);
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${primary}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}
function coreOutline(slug, x, y, size, color) {
  const body = inner(coreSrc(slug, 'outline')).replaceAll('currentColor', color);
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const text = (x, y, s, { size = 16, weight = 400, fill, anchor = 'start', ls = 0, family = FONT } = {}) =>
  `<text x="${x}" y="${y}" font-family="${family}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" letter-spacing="${ls}">${esc(s)}</text>`;
const frame = (w, h, t, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" rx="20" fill="${t.bg}"/>${body}</svg>`;

// Core collection, read from the package's own SVG file names (outline/duotone pairs).
const CORE = [
  [
    'Software Engineering',
    [
      'software-development',
      'web-applications',
      'saas-platforms',
      'mobile-applications',
      'business-websites',
      'content-management',
    ],
  ],
  [
    'AI and Automation',
    [
      'artificial-intelligence',
      'ai-agents',
      'mcp-integrations',
      'api-development',
      'business-automation',
      'workflow-management',
    ],
  ],
  [
    'Cloud and Infrastructure',
    ['cloud-infrastructure', 'web-hosting', 'managed-hosting', 'networking', 'containers', 'databases'],
  ],
  ['Business Systems', ['erp', 'crm', 'customer-portals', 'dashboards', 'ecommerce', 'business-analytics']],
  ['Security and Operations', ['cybersecurity', 'monitoring', 'backup', 'disaster-recovery', 'dev-ops', 'maintenance']],
  [
    'Professional Services',
    [
      'technical-consulting',
      'system-architecture',
      'system-integration',
      'technical-support',
      'documentation',
      'project-management',
    ],
  ],
];
const LABEL = {
  'software-development': 'Software Development',
  'web-applications': 'Web Applications',
  'saas-platforms': 'SaaS Platforms',
  'mobile-applications': 'Mobile Applications',
  'business-websites': 'Business Websites',
  'content-management': 'Content Management',
  'artificial-intelligence': 'Artificial Intelligence',
  'ai-agents': 'AI Agents',
  'mcp-integrations': 'MCP Integrations',
  'api-development': 'API Development',
  'business-automation': 'Business Automation',
  'workflow-management': 'Workflow Management',
  'cloud-infrastructure': 'Cloud Infrastructure',
  'web-hosting': 'Web Hosting',
  'managed-hosting': 'Managed Hosting',
  networking: 'Networking',
  containers: 'Containers',
  databases: 'Databases',
  erp: 'ERP',
  crm: 'CRM',
  'customer-portals': 'Customer Portals',
  dashboards: 'Dashboards',
  ecommerce: 'eCommerce',
  'business-analytics': 'Business Analytics',
  cybersecurity: 'Cybersecurity',
  monitoring: 'Monitoring',
  backup: 'Backup',
  'disaster-recovery': 'Disaster Recovery',
  'dev-ops': 'DevOps',
  maintenance: 'Maintenance',
  'technical-consulting': 'Technical Consulting',
  'system-architecture': 'System Architecture',
  'system-integration': 'System Integration',
  'technical-support': 'Technical Support',
  documentation: 'Documentation',
  'project-management': 'Project Management',
};
const pascal = (slug) =>
  'IconDx' +
  slug
    .split('-')
    .map((p) => p[0].toUpperCase() + p.slice(1))
    .join('');

// Generic (non-trademark) outline icons for the catalogue mosaic.
const MOSAIC = [
  'cloud',
  'server',
  'database',
  'api',
  'code',
  'terminal-2',
  'git-branch',
  'lock',
  'shield-check',
  'chart-bar',
  'chart-pie',
  'layout-dashboard',
  'users',
  'user-circle',
  'settings',
  'bell',
  'mail',
  'calendar',
  'search',
  'home',
  'world',
  'device-laptop',
  'device-mobile',
  'robot',
  'brain',
  'bolt',
  'rocket',
  'package',
  'box',
  'cpu',
  'wifi',
  'network',
  'plug',
  'link',
  'file-code',
  'folder',
  'photo',
  'camera',
  'map-pin',
  'credit-card',
  'shopping-cart',
  'truck',
  'message',
  'messages',
  'phone',
  'video',
  'microphone',
  'music',
  'heart',
  'star',
  'flag',
  'bookmark',
  'clock',
  'hourglass',
  'key',
  'fingerprint',
  'eye',
  'filter',
  'adjustments',
  'palette',
  'brush',
  'pencil',
  'trash',
  'download',
  'upload',
  'refresh',
  'share',
  'cloud-upload',
  'cloud-download',
  'server-2',
  'database-cog',
  'container',
  'stack-2',
  'sitemap',
  'hierarchy',
  'binary-tree',
  'webhook',
  'sparkles',
  'wand',
  'qrcode',
  'receipt',
  'wallet',
  'building',
  'briefcase',
  'school',
  'ticket',
  'gift',
  'leaf',
  'sun',
  'moon',
  'cloud-rain',
  'bulb',
  'target',
  'trophy',
  'compass',
  'planet',
  'atom',
  'flask',
  'dna',
  'stethoscope',
  'lifebuoy',
  'headset',
  'book',
  'notebook',
  'clipboard-check',
  'checklist',
  'list-check',
  'layout-kanban',
  'table',
  'report-analytics',
  'trending-up',
  'presentation',
  'speakerphone',
].filter(hasOutline);

// ---- compositions -------------------------------------------------------
function hero(t, mode) {
  const W = 1280,
    H = 440;
  let b = '';
  // soft brand glow
  b += `<defs><radialGradient id="g" cx="0.82" cy="0.45" r="0.55"><stop offset="0" stop-color="${ORANGE}" stop-opacity="${mode === 'dark' ? 0.18 : 0.1}"/><stop offset="1" stop-color="${ORANGE}" stop-opacity="0"/></radialGradient></defs><rect width="${W}" height="${H}" rx="20" fill="url(#g)"/>`;
  b += text(72, 104, '@DXBMARK/ICONS', { size: 15, weight: 700, fill: ORANGE, ls: 2.4 });
  b += text(72, 168, 'Every icon your product needs.', { size: 42, weight: 700, fill: t.ink, ls: -1 });
  b += text(72, 222, 'One install.', { size: 42, weight: 700, fill: t.ink, ls: -1 });
  b += text(72, 272, `${fmt(C.outline)} Tabler icons in Outline, ${fmt(DU.twoColour)} in two-colour Duotone,`, {
    size: 22,
    fill: t.muted,
  });
  b += text(72, 304, `plus ${fmt(C.filled)} filled and ${C.dxbmarkCore} DXBMARK Core icons.`, {
    size: 22,
    fill: t.muted,
  });
  // npm pill
  b += `<rect x="72" y="334" width="372" height="52" rx="12" fill="${t.panel}" stroke="${t.line}"/>`;
  b += text(96, 367, '$', { size: 17, weight: 600, fill: ORANGE, family: 'DejaVu Sans Mono, monospace' });
  b += text(118, 367, 'npm install @dxbmark/icons', {
    size: 17,
    weight: 500,
    fill: t.ink,
    family: 'DejaVu Sans Mono, monospace',
  });
  // icon cluster 4 x 4
  const picks = [
    'managed-hosting',
    'ai-agents',
    'cloud-infrastructure',
    'cybersecurity',
    'dashboards',
    'api-development',
    'containers',
    'databases',
    'business-automation',
    'networking',
    'monitoring',
    'saas-platforms',
    'mcp-integrations',
    'ecommerce',
    'technical-support',
    'system-architecture',
  ];
  const x0 = 760,
    y0 = 52,
    cell = 84,
    gap = 12;
  picks.forEach((slug, i) => {
    const r = Math.floor(i / 4),
      c = i % 4;
    const x = x0 + c * (cell + gap) + (r % 2 ? 24 : 0),
      y = y0 + r * (cell + gap);
    const hl = i === 5;
    const hlFill = mode === 'dark' ? ORANGE : NAVY;
    b += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="18" fill="${hl ? hlFill : t.tile}" stroke="${hl ? hlFill : t.line}"/>`;
    b += duo(slug, x + 22, y + 22, 40, hl ? '#FFFFFF' : t.primary, hl && mode === 'dark' ? NAVY : ORANGE);
  });
  return frame(W, H, t, b);
}

function stats(t) {
  const W = 1280,
    H = 200;
  const items = [
    [fmt(C.outline), 'Technology Outline'],
    [fmt(DU.twoColour), 'Two-colour Duotone'],
    [fmt(C.filled), 'Tabler Filled'],
    [String(C.dxbmarkCore), 'DXBMARK Core'],
  ];
  let b = '';
  const w = (W - 96) / 4;
  items.forEach(([n, l], i) => {
    const x = 48 + i * w;
    b += `<rect x="${x + 8}" y="32" width="${w - 16}" height="136" rx="16" fill="${t.panel}" stroke="${t.line}"/>`;
    b += text(x + 36, 102, n, { size: 44, weight: 700, fill: i === 1 ? ORANGE : t.ink, ls: -1 });
    b += text(x + 36, 140, l, { size: 19, fill: t.muted });
  });
  return frame(W, H, t, b);
}

function coreGrid(t) {
  const W = 1280,
    rowH = 150,
    top = 120,
    H = top + CORE.length * rowH + 40;
  let b = '';
  b += text(56, 66, 'DXBMARK Core', { size: 30, weight: 700, fill: t.ink, ls: -0.5 });
  b += text(
    56,
    100,
    `${C.dxbmarkCore} service icons for technology companies. Premium Duotone shown, Technology Outline included.`,
    { size: 20, fill: t.muted },
  );
  CORE.forEach(([cat, slugs], r) => {
    const y = top + r * rowH;
    b += text(56, y + 18, cat.toUpperCase(), { size: 15, weight: 700, fill: ORANGE, ls: 1.4 });
    slugs.forEach((slug, c) => {
      const x = 56 + c * 196;
      b += `<rect x="${x}" y="${y + 30}" width="180" height="104" rx="14" fill="${t.panel}" stroke="${t.line}"/>`;
      b += duo(slug, x + 72, y + 40, 36, t.primary, ORANGE);
      const lb = LABEL[slug];
      const sp = lb.length > 13 ? lb.lastIndexOf(' ', Math.ceil(lb.length / 2) + 3) : -1;
      if (sp > 0) {
        b += text(x + 90, y + 106, lb.slice(0, sp), { size: 16, weight: 500, fill: t.ink, anchor: 'middle' });
        b += text(x + 90, y + 125, lb.slice(sp + 1), { size: 16, weight: 500, fill: t.ink, anchor: 'middle' });
      } else b += text(x + 90, y + 116, lb, { size: 16, weight: 500, fill: t.ink, anchor: 'middle' });
    });
  });
  return frame(W, H, t, b);
}

function outlineVsDuotone(t) {
  const W = 1280,
    H = 360;
  const picks = [
    'managed-hosting',
    'ai-agents',
    'cybersecurity',
    'dashboards',
    'containers',
    'technical-support',
    'business-automation',
    'cloud-infrastructure',
  ];
  let b = '';
  b += text(56, 62, 'Two approved directions, one geometry', { size: 26, weight: 700, fill: t.ink, ls: -0.4 });
  const rows = [
    ['A', 'Technology Outline', 'For product UIs and dashboards'],
    ['B', 'Premium Duotone', 'For brand, website and marketing'],
  ];
  rows.forEach(([k, n, d], r) => {
    const y = 96 + r * 128;
    b += `<rect x="56" y="${y}" width="${W - 112}" height="112" rx="16" fill="${t.panel}" stroke="${t.line}"/>`;
    b += `<rect x="80" y="${y + 36}" width="40" height="40" rx="10" fill="${r ? ORANGE : t.primary}"/>`;
    b += text(100, y + 63, k, { size: 18, weight: 700, fill: r ? '#FFFFFF' : t.bg, anchor: 'middle' });
    b += text(140, y + 52, n, { size: 21, weight: 700, fill: t.ink });
    b += text(140, y + 78, d, { size: 16, fill: t.muted });
    picks.forEach((slug, i) => {
      const x = 470 + i * 92;
      b += r ? duo(slug, x, y + 32, 48, t.primary, ORANGE) : coreOutline(slug, x, y + 32, 48, t.primary);
    });
  });
  return frame(W, H, t, b);
}

function colourRoles(t) {
  const W = 1280,
    H = 340;
  const slug = 'managed-hosting';
  const cards = [
    ['Brand', 'primary navy, secondary orange', NAVY, ORANGE, '#FFFFFF'],
    ['On dark', 'primary white, secondary orange', '#FFFFFF', ORANGE, NAVY],
    ['Monochrome', 'one colour for both roles', NAVY, NAVY, '#FFFFFF'],
    ['Custom', 'any two colours you pass', '#2563EB', '#10B981', '#FFFFFF'],
  ];
  let b = '';
  b += text(56, 62, 'Colour roles, not random colours', { size: 26, weight: 700, fill: t.ink, ls: -0.4 });
  b += text(56, 90, 'A primary structure and a secondary accent, set with props or CSS variables.', {
    size: 19,
    fill: t.muted,
  });
  const w = (W - 112 - 48) / 4;
  cards.forEach(([n, d, p, s, bg], i) => {
    const x = 56 + i * (w + 16);
    b += `<rect x="${x}" y="118" width="${w}" height="196" rx="16" fill="${t.panel}" stroke="${t.line}"/>`;
    b += `<rect x="${x + 20}" y="138" width="${w - 40}" height="104" rx="12" fill="${bg}" stroke="${t.line}"/>`;
    b += duo(slug, x + w / 2 - 30, 160, 60, p, s);
    b += text(x + 20, 274, n, { size: 19, weight: 700, fill: t.ink });
    b += text(x + 20, 298, d, { size: 15, fill: t.muted });
  });
  return frame(W, H, t, b);
}

function sizes(t) {
  const W = 1280,
    H = 340;
  const S = [16, 20, 24, 32, 48, 64, 96, 192];
  let b = '';
  b += text(56, 62, 'Sharp at every size', { size: 26, weight: 700, fill: t.ink, ls: -0.4 });
  b += text(56, 90, 'The 24 px grid scales cleanly from 16 to 192 px.', { size: 19, fill: t.muted });
  let x = (W - (S.reduce((a, v) => a + v, 0) + 56 * (S.length - 1))) / 2;
  const base = 300;
  S.forEach((s) => {
    b += duo('cloud-infrastructure', x, base - s, s, t.primary, ORANGE);
    b += text(x + s / 2, base + 28, `${s}`, { size: 16, weight: 600, fill: t.muted, anchor: 'middle' });
    x += s + 56;
  });
  return frame(W, H, t, b);
}

function mosaic(t, mode) {
  const W = 1280,
    H = 470,
    cols = 19,
    rows = 6,
    cell = 60;
  let b = '';
  const x0 = (W - cols * cell) / 2 + 17,
    y0 = 112;
  b += text(56, 60, 'The complete Tabler catalogue, in both directions', {
    size: 26,
    weight: 700,
    fill: t.ink,
    ls: -0.4,
  });
  b += text(
    56,
    92,
    `${fmt(C.outline)} outline icons from Tabler Icons ${meta.upstream.version} (MIT). ${fmt(DU.twoColour)} have a two-colour Duotone variant.`,
    { size: 19, fill: t.muted },
  );
  // deterministic shuffle, so each icon appears once before any repeats
  const order = MOSAIC.map((n, i) => [((i + 1) * 2654435761) % 4294967296, n])
    .sort((a, b) => a[0] - b[0])
    .map((p) => p[1]);
  let k = 0;
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const name = order[k % order.length];
      const asDuo = (c + r) % 3 === 0 && hasDuo(name);
      const op = 1 - Math.max(0, r - 2) * 0.2;
      const ink = mode === 'dark' ? '#C9D3E3' : '#33476B';
      b += `<g opacity="${op.toFixed(2)}">${asDuo ? tduo(name, x0 + c * cell, y0 + r * cell + 6, 26, mode === 'dark' ? '#FFFFFF' : NAVY, ORANGE, 1.75) : outline(name, x0 + c * cell, y0 + r * cell + 6, 26, ink, 1.75)}</g>`;
      k++;
    }
  return frame(W, H, t, b);
}

function social() {
  const t = THEMES.dark,
    W = 1280,
    H = 640;
  let b = `<defs><radialGradient id="g" cx="0.78" cy="0.5" r="0.6"><stop offset="0" stop-color="${ORANGE}" stop-opacity="0.2"/><stop offset="1" stop-color="${ORANGE}" stop-opacity="0"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#g)"/>`;
  b += text(80, 200, 'ICON SYSTEM', { size: 22, weight: 800, fill: ORANGE, ls: 4 });
  b += text(80, 290, 'DXBMARK Icons', { size: 76, weight: 800, fill: '#FFFFFF', ls: -2 });
  b += text(80, 350, `${fmt(C.outline)} outline, ${fmt(DU.twoColour)} two-colour duotone, ${fmt(C.filled)} filled,`, {
    size: 26,
    fill: '#C9D3E3',
  });
  b += text(80, 384, `${C.dxbmarkCore} DXBMARK Core. One package.`, { size: 26, fill: '#C9D3E3' });
  b += `<rect x="80" y="420" width="420" height="60" rx="14" fill="${t.panel}" stroke="${t.line}"/>`;
  b += text(104, 458, 'npm install @dxbmark/icons', {
    size: 21,
    weight: 500,
    fill: '#FFFFFF',
    family: 'DejaVu Sans Mono, monospace',
  });
  const picks = [
    'managed-hosting',
    'ai-agents',
    'cybersecurity',
    'dashboards',
    'containers',
    'cloud-infrastructure',
    'api-development',
    'technical-support',
    'databases',
  ];
  picks.forEach((slug, i) => {
    const r = Math.floor(i / 3),
      c = i % 3,
      x = 800 + c * 128,
      y = 140 + r * 128;
    b += `<rect x="${x}" y="${y}" width="108" height="108" rx="22" fill="${i === 4 ? ORANGE : t.tile}" stroke="${t.line}"/>`;
    b += duo(slug, x + 28, y + 28, 52, '#FFFFFF', i === 4 ? NAVY : ORANGE);
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${t.bg}"/>${b}</svg>`;
}

// ---- render -------------------------------------------------------------
const fontFiles = [
  '/usr/share/fonts/opentype/inter/Inter-Regular.otf',
  '/usr/share/fonts/opentype/inter/Inter-Medium.otf',
  '/usr/share/fonts/opentype/inter/Inter-SemiBold.otf',
  '/usr/share/fonts/opentype/inter/Inter-Bold.otf',
  '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf',
  '/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf',
].filter(existsSync);
function save(name, svg) {
  writeFileSync(join(OUT, `${name}.svg`), svg);
  const png = new Resvg(svg, {
    fitTo: { mode: 'zoom', value: 2 },
    font: { fontFiles, loadSystemFonts: false, defaultFontFamily: FONT },
  })
    .render()
    .asPng();
  writeFileSync(join(OUT, `${name}.png`), png);
}
for (const mode of ['light', 'dark']) {
  const t = THEMES[mode];
  save(`hero-${mode}`, hero(t, mode));
  save(`stats-${mode}`, stats(t));
  save(`core-grid-${mode}`, coreGrid(t));
  save(`outline-vs-duotone-${mode}`, outlineVsDuotone(t));
  save(`colour-roles-${mode}`, colourRoles(t));
  save(`sizes-${mode}`, sizes(t));
  save(`catalogue-${mode}`, mosaic(t, mode));
}
save('social-preview', social());
console.log('rendered to', OUT, 'mosaic icons:', MOSAIC.length, 'counts:', C);
export { pascal };
