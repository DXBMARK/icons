/* DXBMARK Icons website (landing page). ES module, no third-party runtime code except the locally bundled Motion build.
 * Draws icons with the package's own renderer (../explorer/render.js) from the same catalogue the Explorer uses
 * (../explorer/catalogue.json), so the site never ships a second copy of the icon data. Every icon on the first
 * screen is already in the HTML (written at build time). This script adds behaviour once the catalogue is loaded. */
import { toSvg, variantsOf, defaultVariantOf } from '../explorer/render.js';
import { initShared, initTabs } from '../explorer/shared/ui.js';

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const NAVY = '#0A1F46';
const ORANGE = '#F97E1B';
const fmt = (n) => n.toLocaleString('en-GB');
const root = document.documentElement;

// ---- storage: theme is shared with the Explorer ('dx-theme'); light is the default even when the OS is dark.
const load = (k, d) => {
  try {
    const v = localStorage.getItem(k);
    return v === null ? d : JSON.parse(v);
  } catch {
    return d;
  }
};
const store = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* storage unavailable: the choice lasts for this visit only */
  }
};
const loadTheme = () => {
  try {
    return localStorage.getItem('dx-theme') === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
};

// ---- SVG markup from the package renderer. toSvg escapes every value and keeps only plain shape elements, so its
// output is the only HTML this script ever parses. The template element keeps the parse inert.
const tpl = document.createElement('template');
const setSvg = (el, markup) => {
  tpl.innerHTML = markup;
  el.replaceChildren(tpl.content.cloneNode(true));
};

// ---- motion: the official Motion library (motion/mini), bundled locally into motion.js at build time.
// Falls back to the browser's own Web Animations API if the bundle cannot load. Nothing loops, nothing moves
// on its own after the first entrance (under one second), and nothing animates when the visitor prefers reduced
// motion. The old Pause motion setting ('dx-motion') is retired: the early theme script removes it on every page.
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
let engine = null;
const motionReady = import('./motion.js')
  .then((m) => {
    engine = m;
    root.dataset.motion = 'motion';
  })
  .catch(() => {
    root.dataset.motion = 'native';
  });
const still = () => reduce.matches;
function play(el, keyframes, { duration = 0.26, delay = 0 } = {}) {
  if (!el || still()) return;
  const ease = [0.22, 0.8, 0.25, 1];
  if (engine) engine.animate(el, keyframes, { duration, delay, ease });
  else
    el.animate?.(keyframes, { duration: duration * 1000, delay: delay * 1000, easing: 'cubic-bezier(.22,.8,.25,1)' });
}
function playEach(els, keyframes, { duration = 0.3, step = 0.012, max = 24 } = {}) {
  els.slice(0, max).forEach((el, i) => play(el, keyframes, { duration, delay: i * step }));
}
const pop = (el) => play(el, { opacity: [0.45, 1], transform: ['scale(.91)', 'scale(1)'] }, { duration: 0.23 });

// ---- catalogue: [data, component, category, tags, label, trademark] rows, built from the Explorer catalogue.
let rows = [];
let ids = new Map();
let search = new Map();
const lucide = new Map();
const aliases = new Map();
const pascal = (n) =>
  'Icon' +
  n
    .split('-')
    .map((p) => p[0].toUpperCase() + p.slice(1))
    .join('');
const nodes = (ps) => ps.map((p) => (typeof p === 'string' ? ['path', { d: p }] : ['path', { d: p[0], ...p[1] }]));
function build(cat) {
  const out = [];
  const outline = new Map();
  for (const [name, ci, tags, ps, roles, fl, cls] of cat.icons) {
    const category = cat.categories[ci];
    const C = pascal(name);
    const trademark = cls === 'brand-excluded';
    const o = nodes(ps);
    outline.set(name, o);
    out.push([
      { id: name, o, ...(roles ? { r: { a: roles[0], f: roles[1] } } : {}) },
      C,
      category,
      tags,
      '',
      trademark,
    ]);
    if (fl) out.push([{ id: name + '-filled', fl: nodes(fl) }, C + 'Filled', category, tags, '', trademark]);
  }
  for (const [C, label, category, source, roles, id] of cat.core)
    out.push([{ id, o: outline.get(source), r: { a: roles[0], f: roles[1] } }, C, category, '', label, false]);
  for (const [target, names] of Object.entries(cat.lucide || {}))
    lucide.set(
      target,
      names.flatMap((n) => [n, n + 'Icon']),
    );
  for (const [alias, target] of Object.entries(cat.aliases || {})) {
    if (!aliases.has(target)) aliases.set(target, []);
    aliases.get(target).push(alias);
  }
  rows = out;
  ids = new Map(rows.map((r) => [r[0].id, r]));
  search = new Map(
    rows.map((r) => [
      r[0].id,
      [r[0].id, r[1], r[2], r[3], r[4], ...(lucide.get(r[1]) || []), ...(aliases.get(r[1]) || [])]
        .join(' ')
        .toLowerCase(),
    ]),
  );
}

let loading = null;
function ensure() {
  if (loading) return loading;
  const status = $('#lib-status');
  const grid = $('#icon-grid');
  status.hidden = false;
  $('#lib-status-text').textContent = 'Loading the icon library…';
  $('#lib-retry').hidden = true;
  grid.setAttribute('aria-busy', 'true');
  loading = fetch(new URL('../explorer/catalogue.json', import.meta.url))
    .then((r) => {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    })
    .then((cat) => {
      build(cat);
      status.hidden = true;
      grid.removeAttribute('aria-busy');
      ready();
    })
    .catch(() => {
      loading = null;
      grid.removeAttribute('aria-busy');
      $('#lib-status-text').textContent = 'The icon library could not load. Check your connection.';
      $('#lib-retry').hidden = false;
    });
  return loading;
}

// ---- state
const FEATURED = [
  'dx-cloud-infrastructure', 'dx-ai-agents', 'dx-software-development', 'dx-cybersecurity', 'dx-databases',
  'dx-dev-ops', 'dx-system-architecture', 'dx-business-automation', 'server', 'cloud', 'database', 'shield-check',
  'code', 'terminal', 'search', 'adjustments', 'rocket', 'world', 'device-desktop', 'layout-dashboard', 'network',
  'cube', 'git-branch', 'chart-bar', 'bolt', 'package', 'mail', 'bell', 'calendar', 'user', 'settings', 'lock',
  'file-code', 'device-mobile', 'heart', 'star', 'bookmark', 'folder', 'download', 'upload', 'copy', 'check',
  'brand-github', 'brand-react', 'brand-typescript', 'brand-vue', 'circle-check-filled', 'heart-filled',
  'star-filled', 'home', 'api', 'cloud-upload', 'device-laptop', 'command', 'components', 'chart-line', 'key',
  'fingerprint', 'activity', 'wifi',
]; // prettier-ignore
const rank = new Map(FEATURED.map((v, i) => [v, i]));
const favs = new Set(load('dx-favourites', []));
const state = {
  theme: loadTheme(),
  filter: 'all',
  category: 'all',
  q: '',
  page: 0,
  pageSize: 36,
  sort: 'featured',
  onlyFaves: false,
  id: 'dx-cloud-infrastructure',
  variant: 'duotone',
  size: 72,
  stroke: 2,
  canvas: 'auto',
  custom: false,
  primary: NAVY,
  secondary: ORANGE,
};

// ---- helpers
const ui = (id, size = 20, variant) => {
  const r = ids.get(id);
  return r ? toSvg(r[0], { size, variant: variant || defaultVariantOf(r[0]), color: 'currentColor', primaryColor: 'currentColor', secondaryColor: ORANGE, quiet: true }) : '';
}; // prettier-ignore
const label = (r) => r[4] || r[0].id.replaceAll('-', ' ');
const pressed = (sel, attr, value) =>
  $$(sel).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset[attr] === value)));
const canvasDark = () => state.canvas === 'dark' || (state.canvas === 'auto' && state.theme === 'dark');
const colour = () => (state.custom ? state.primary : canvasDark() ? '#EAF0FF' : NAVY);
const second = () => (state.custom ? state.secondary : ORANGE);
const lum = (h) => {
  const [r, g, b] = h
    .slice(1)
    .match(/../g)
    .map((x) => parseInt(x, 16) / 255)
    .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return r * 0.2126 + g * 0.7152 + b * 0.0722;
};
const contrast = (a, b) => {
  const x = lum(a);
  const y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
const currentSvg = () =>
  toSvg(ids.get(state.id)[0], {
    size: state.size,
    stroke: state.stroke,
    variant: state.variant,
    color: colour(),
    primaryColor: colour(),
    secondaryColor: second(),
    quiet: true,
  });
function reactCode() {
  const r = ids.get(state.id);
  const props =
    state.variant === 'duotone'
      ? `variant="duotone" primaryColor="${colour()}" secondaryColor="${second()}"`
      : `variant="${state.variant}" color="${colour()}"`;
  const stroke = state.variant === 'filled' ? '' : ` stroke={${state.stroke}}`;
  return `import { ${r[1]} } from '@dxbmark/icons';\n\n<${r[1]} size={${state.size}}${stroke} ${props} />;`;
}

// ---- inspector
function refresh() {
  const r = ids.get(state.id);
  if (!r) return;
  $('#selected-name').textContent = label(r);
  $('#selected-meta').textContent = r[2] + ' / ' + r[0].id;
  $('#preview').classList.toggle('is-dark', canvasDark());
  setSvg($('#preview-svg'), currentSvg());
  $('#preview-size').textContent = `${state.size} PX`;
  $('#size').value = state.size;
  $('#stroke').value = state.stroke;
  $('#size-value').textContent = state.size + ' px';
  $('#stroke-value').textContent = state.stroke;
  $('#primary').value = colour().toLowerCase();
  $('#secondary').value = second().toLowerCase();
  $('#secondary').disabled = state.variant !== 'duotone';
  $('#stroke').disabled = state.variant === 'filled';
  $('#component-label').textContent = r[1];
  const vb = $('#variant-buttons');
  vb.replaceChildren(
    ...variantsOf(r[0]).map((v) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.variant = v;
      b.textContent = v[0].toUpperCase() + v.slice(1);
      b.setAttribute('aria-pressed', String(v === state.variant));
      return b;
    }),
  );
  pressed('[data-canvas]', 'canvas', state.canvas);
  $('#contrast-warning').hidden = contrast(colour(), canvasDark() ? NAVY : '#FFFFFF') >= 3;
  const fav = $('#fav');
  fav.setAttribute('aria-pressed', String(favs.has(state.id)));
  fav.setAttribute('aria-label', favs.has(state.id) ? 'Remove the selected icon from saved' : 'Save the selected icon');
  $('#saved-count').textContent = fmt(favs.size);
}
function choose(id, variant) {
  const r = ids.get(id);
  if (!r) return;
  state.id = id;
  const vs = variantsOf(r[0]);
  state.variant =
    variant && vs.includes(variant)
      ? variant
      : (state.filter === 'duotone' || id.startsWith('dx-')) && r[0].r
        ? 'duotone'
        : defaultVariantOf(r[0]);
  $$('.icon-tile').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
  refresh();
  pop($('#preview-svg'));
}

// ---- library grid
function matches(r) {
  const d = r[0];
  const f = state.filter;
  const dx = d.id.startsWith('dx-');
  const filled = d.id.endsWith('-filled');
  if (f === 'outline' && (!d.o || dx || filled)) return false;
  if (f === 'duotone' && (!d.r || dx || filled)) return false;
  if (f === 'filled' && (!d.fl || !filled)) return false;
  if (f === 'core' && !dx) return false;
  if (f === 'lucide' && !lucide.has(r[1])) return false;
  if (state.category !== 'all' && r[2] !== state.category) return false;
  if (state.onlyFaves && !favs.has(d.id)) return false;
  const words = state.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return words.every((w) => search.get(d.id).includes(w));
}
function renderGrid() {
  const result = rows.filter(matches);
  if (state.sort === 'az') result.sort((a, b) => a[0].id.localeCompare(b[0].id));
  else if (state.sort === 'za') result.sort((a, b) => b[0].id.localeCompare(a[0].id));
  else result.sort((a, b) => (rank.get(a[0].id) ?? 1e5) - (rank.get(b[0].id) ?? 1e5) || a[0].id.localeCompare(b[0].id));
  const pages = Math.max(1, Math.ceil(result.length / state.pageSize));
  state.page = Math.max(0, Math.min(state.page, pages - 1));
  $('#result-count').textContent = fmt(result.length) + (result.length === 1 ? ' entry' : ' entries');
  $('#page-info').textContent = state.page + 1 + ' / ' + fmt(pages);
  $('#prev').disabled = state.page === 0;
  $('#next').disabled = state.page === pages - 1;
  const frag = document.createDocumentFragment();
  for (const r of result.slice(state.page * state.pageSize, (state.page + 1) * state.pageSize)) {
    const d = r[0];
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'icon-tile';
    b.dataset.id = d.id;
    b.setAttribute('aria-pressed', String(state.id === d.id));
    b.title = label(r);
    const duo = (state.filter === 'duotone' || d.id.startsWith('dx-')) && d.r;
    setSvg(b, ui(d.id, 28, duo ? 'duotone' : defaultVariantOf(d)));
    const s = document.createElement('span');
    s.className = 'tile-name';
    s.textContent = d.id;
    b.append(s);
    frag.append(b);
  }
  if (!result.length) {
    const empty = document.createElement('div');
    empty.className = 'empty';
    const title = document.createElement('strong');
    title.textContent = 'No matching icons';
    const reset = document.createElement('button');
    reset.type = 'button';
    reset.textContent = 'Clear filters';
    reset.addEventListener('click', () => browse('all', 'all', false));
    empty.append(title, reset);
    frag.append(empty);
  }
  const grid = $('#icon-grid');
  grid.replaceChildren(frag);
  playEach([...grid.children], { opacity: [0.5, 1] }, { duration: 0.17, step: 0.009, max: 12 });
}
const scrollBehaviour = () => (still() ? 'instant' : 'smooth');
function browse(f = 'all', category = 'all', scroll = true) {
  Object.assign(state, { filter: f, category, q: '', page: 0, onlyFaves: false });
  $('#search').value = '';
  $('#category').value = category;
  $('#favorites-filter').setAttribute('aria-pressed', 'false');
  pressed('[data-filter]', 'filter', f);
  renderGrid();
  if (scroll) $('#studio').scrollIntoView({ block: 'start', behavior: scrollBehaviour() });
}
function toLibrary(q) {
  browse('all', 'all', false);
  state.q = q;
  $('#search').value = q;
  renderGrid();
  $('#studio').scrollIntoView({ block: 'start', behavior: scrollBehaviour() });
  $('#search').focus({ preventScroll: true });
}
function showFieldIcon(b) {
  toLibrary(b.dataset.fieldIcon);
  choose(b.dataset.fieldIcon, b.dataset.fieldVariant);
  $('#selected-name').setAttribute('tabindex', '-1');
  $('#selected-name').focus({ preventScroll: true });
}

// ---- small utilities
let toastTimer;
function toast(s) {
  const t = $('#toast');
  t.textContent = s;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}
async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const t = document.createElement('textarea');
    t.value = text;
    t.style.cssText = 'position:fixed;left:-9999px';
    document.body.append(t);
    t.select();
    const ok = document.execCommand('copy');
    t.remove();
    if (!ok) return toast('Clipboard unavailable');
  }
  toast('Copied');
}
function save(blob, name) {
  const a = document.createElement('a');
  const url = URL.createObjectURL(blob);
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast('Downloaded ' + name);
}
// PNG: a real raster at four times the chosen size, drawn from the same SVG as Copy SVG and SVG download.
function png() {
  const url = URL.createObjectURL(new Blob([currentSvg()], { type: 'image/svg+xml' }));
  const name = state.id;
  const px = state.size * 4;
  const im = new Image();
  im.onload = () => {
    try {
      const c = document.createElement('canvas');
      c.width = c.height = px;
      c.getContext('2d').drawImage(im, 0, 0, px, px);
      c.toBlob((b) => (b ? save(b, name + '.png') : toast('PNG export unavailable')), 'image/png');
    } finally {
      URL.revokeObjectURL(url);
    }
  };
  im.onerror = () => {
    URL.revokeObjectURL(url);
    toast('PNG export failed');
  };
  im.src = url;
}

// ---- theme, tooltips, package manager switchers and copy buttons: shared with the Explorer (explorer/shared/ui.js).
// The theme is applied before first paint by the early script in the page head; icons redraw when it changes.
document.addEventListener('dx:theme', (e) => {
  state.theme = e.detail;
  if (rows.length) refresh();
});
initShared();

// ---- framework tabs in the Developer Reference (build-time panels, ARIA tabs pattern)
initTabs($('#framework-tabs'), (t) => pop($('#' + t.getAttribute('aria-controls'))?.querySelector('pre')));

// ---- events that need the catalogue
document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.copy) return copy(b.dataset.copy);
  const needs = b.dataset.filter || b.dataset.browse || b.dataset.domain || b.dataset.id || b.dataset.variant || b.dataset.canvas;
  if (!needs) return;
  ensure().then(() => {
    if (b.dataset.filter) {
      state.filter = b.dataset.filter;
      state.page = 0;
      pressed('[data-filter]', 'filter', state.filter);
      renderGrid();
    }
    if (b.dataset.browse) browse(b.dataset.browse);
    if (b.dataset.domain) browse('core', b.dataset.domain);
    if (b.dataset.id) {
      choose(b.dataset.id);
      if (window.innerWidth < 720) $('#inspector').scrollIntoView({ block: 'nearest', behavior: scrollBehaviour() });
    }
    if (b.dataset.variant) {
      state.variant = b.dataset.variant;
      refresh();
      pop($('#preview-svg'));
    }
    if (b.dataset.canvas) {
      state.canvas = b.dataset.canvas;
      refresh();
    }
  });
}); // prettier-ignore
$('#hero-search-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const q = $('#hero-search').value.trim();
  ensure().then(() => toLibrary(q));
});
$$('[data-query]').forEach((b) =>
  b.addEventListener('click', () => {
    $('#hero-search').value = b.dataset.query;
    ensure().then(() => toLibrary(b.dataset.query));
  }),
);
$('#search').addEventListener('input', (e) => {
  state.q = e.target.value;
  state.page = 0;
  ensure().then(renderGrid);
});
$('#lib-retry').addEventListener('click', () => ensure());
document.addEventListener('keydown', (e) => {
  const a = document.activeElement;
  if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(a.tagName) && !a.isContentEditable) {
    e.preventDefault();
    $('#search').focus();
    $('#studio').scrollIntoView({ block: 'start' });
  }
});

// Wired once, when the catalogue is ready.
function ready() {
  $$('[data-wait]').forEach((el) => {
    el.disabled = false;
    el.removeAttribute('data-wait');
  });
  $$('.field-glyph').forEach((b) => (b.disabled = false));
  $('#category').addEventListener('change', (e) => {
    state.category = e.target.value;
    state.page = 0;
    renderGrid();
  });
  $('#sort').addEventListener('change', (e) => {
    state.sort = e.target.value;
    state.page = 0;
    renderGrid();
  });
  $('#prev').addEventListener('click', () => {
    state.page--;
    renderGrid();
  });
  $('#next').addEventListener('click', () => {
    state.page++;
    renderGrid();
  });
  $('#size').addEventListener('input', (e) => {
    state.size = +e.target.value;
    refresh();
  });
  $('#stroke').addEventListener('input', (e) => {
    state.stroke = +e.target.value;
    refresh();
  });
  $('#primary').addEventListener('input', (e) => {
    state.secondary = second();
    state.custom = true;
    state.primary = e.target.value;
    refresh();
  });
  $('#secondary').addEventListener('input', (e) => {
    state.primary = colour();
    state.custom = true;
    state.secondary = e.target.value;
    refresh();
  });
  $('#reset-colours').addEventListener('click', () => {
    state.custom = false;
    refresh();
  });
  $('#fav').addEventListener('click', () => {
    if (favs.has(state.id)) favs.delete(state.id);
    else favs.add(state.id);
    store('dx-favourites', [...favs]);
    refresh();
    if (state.onlyFaves) renderGrid();
  });
  $('#favorites-filter').addEventListener('click', () => {
    state.onlyFaves = !state.onlyFaves;
    state.page = 0;
    $('#favorites-filter').setAttribute('aria-pressed', String(state.onlyFaves));
    renderGrid();
  });
  $('#copy-svg').addEventListener('click', () => copy(currentSvg()));
  $('#copy-react').addEventListener('click', () => copy(reactCode()));
  $('#download-svg').addEventListener('click', () =>
    save(new Blob([currentSvg()], { type: 'image/svg+xml' }), state.id + '.svg'),
  );
  $('#download-png').addEventListener('click', png);
  $$('[data-field-icon]').forEach((b) => {
    b.addEventListener('click', () => showFieldIcon(b));
    b.addEventListener('pointerenter', () =>
      play(
        b.querySelector('svg'),
        { transform: ['scale(1)', 'scale(1.22) rotate(-6deg)', 'scale(1)'] },
        { duration: 0.36 },
      ),
    );
  });
  let round = 0;
  $('#shuffle-icons').addEventListener('click', () => {
    round++;
    $$('[data-field-icon]').forEach((b, i) => {
      const d = ids.get(b.dataset.fieldIcon)?.[0];
      if (!d) return;
      const vs = variantsOf(d);
      b.dataset.fieldVariant = vs[(round + i) % vs.length];
      const holder = b.querySelector('[data-icon]');
      setSvg(holder, ui(d.id, Number(holder.dataset.size) || 29, b.dataset.fieldVariant));
      play(holder.querySelector('svg'), { opacity: [0.2, 1], transform: ['rotate(-12deg) scale(.8)', 'rotate(0) scale(1)'] }, { duration: 0.33, delay: Math.min(i, 28) * 0.013 });
    });
  }); // prettier-ignore
  pressed('[data-filter]', 'filter', state.filter);
  $('#saved-count').textContent = fmt(favs.size);
  renderGrid();
  refresh();
  root.dataset.ready = 'true';
}

// ---- Developer Reference contents: the section in view is marked as current, and on phones the list folds
// into a Contents button so it never pushes the reference down. Without this script the list stays open.
(function referenceContents() {
  const toc = $('#ref-toc');
  const toggle = $('#ref-toc-toggle');
  if (!toc || !toggle) return;
  const links = [...toc.querySelectorAll('a[href^="#"]')];
  const sections = links.map((a) => document.getElementById(a.getAttribute('href').slice(1)));
  const current = $('#ref-toc-current');
  const narrow = window.matchMedia('(max-width: 720px)');
  const stickyNav = $('.section-nav');
  // The sticky section bar covers the top of the page on wider screens: a section counts as reached when its
  // heading passes just below it.
  const offset = () => {
    const r =
      stickyNav && window.getComputedStyle(stickyNav).position === 'sticky' ? stickyNav.getBoundingClientRect() : null;
    return (r && r.bottom > 0 ? r.bottom : 0) + 40;
  };
  let active = -1;
  const mark = () => {
    const line = offset();
    let i = -1;
    sections.forEach((s, k) => s && s.getBoundingClientRect().top <= line && (i = k));
    // At the end of the page the last sections cannot reach the line: the lowest one in view is current.
    const end = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    if (end && i >= 0)
      sections.forEach((s, k) => s && k > i && s.getBoundingClientRect().top < window.innerHeight * 0.6 && (i = k));
    // Before the first heading reaches the line, the first section is current once it is well in view.
    if (i < 0 && sections[0] && sections[0].getBoundingClientRect().top < window.innerHeight * 0.6) i = 0;
    if (i === active) return;
    active = i;
    links.forEach((a, k) => (k === i ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')));
    current.textContent = i >= 0 ? links[i].textContent : '';
  };
  let queued = false;
  const onScroll = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => ((queued = false), mark()));
  };
  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toc.toggleAttribute('data-collapsed', narrow.matches && !open);
  };
  const layout = () => {
    toggle.hidden = !narrow.matches;
    setOpen(false);
  };
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  toc.addEventListener('click', (e) => {
    if (e.target.closest('a') && narrow.matches) setOpen(false);
  });
  toc.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && narrow.matches) {
      setOpen(false);
      toggle.focus();
    }
  });
  narrow.addEventListener('change', layout);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('hashchange', mark);
  layout();
  mark();
})();

// ---- start: one short entrance now, the catalogue when the browser is idle (or on the first interaction).
motionReady.then(() => {
  // One short entrance for the icon fields, then everything stays still.
  playEach($$('.field-glyph svg'), { opacity: [0.5, 1], transform: ['translateY(7px)', 'translateY(0)'] }, { duration: 0.38, step: 0.018, max: 18 });
  const io = new window.IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        play(e.target, { opacity: [0.65, 1], transform: ['translateY(8px)', 'translateY(0)'] }, { duration: 0.33 });
        io.unobserve(e.target);
      }),
    { threshold: 0.16 },
  );
  $$('[data-reveal]').forEach((el) => io.observe(el));
}); // prettier-ignore
const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200));
if (document.readyState === 'complete') idle(() => ensure());
else window.addEventListener('load', () => idle(() => ensure()), { once: true });
