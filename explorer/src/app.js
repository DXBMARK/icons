/* DXBMARK Icon Explorer. Renders with the package's own core renderer (render.js), from local catalogue.json.
 * Page chrome (theme, tooltips, copy feedback, tabs) comes from shared/ui.js, the per-icon code from
 * shared/frameworks.js and its highlighting from shared/highlight.js, the same files the landing page uses. */
import { toSvg, variantsOf } from './render.js';
import { initShared, initTabs, initTooltips, copyWithFeedback, announce } from './shared/ui.js';
import { FRAMEWORKS, snippet } from './shared/frameworks.js';
import { highlight } from './shared/highlight.js';

initShared();
{
  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const nodes = (ps) => ps.map((p) => (typeof p === 'string' ? ['path', { d: p }] : ['path', { d: p[0], ...p[1] }]));
  const pascal = (n) =>
    'Icon' +
    n
      .split('-')
      .map((p) => p[0].toUpperCase() + p.slice(1))
      .join('');
  const dataName = (C) => 'icon' + C.slice(4);
  const fmt = (n) => Number(n).toLocaleString('en-GB');
  const DEFAULTS = {
    coll: 'all',
    cat: '',
    q: '',
    size: 32,
    stroke: 2,
    preset: 'brand',
    pc: '#0A1F46',
    sc: '#F97E1B',
    bg: 'light',
  };
  const S = { ...DEFAULTS, active: 0 };
  try {
    Object.assign(S, JSON.parse(localStorage.getItem('dxi-explorer') || '{}'), { q: '', cat: '', active: 0 });
  } catch {
    /* storage unavailable */
  }
  const save = () => {
    try {
      const { coll, size, stroke, preset, pc, sc, bg } = S;
      localStorage.setItem('dxi-explorer', JSON.stringify({ coll, size, stroke, preset, pc, sc, bg }));
    } catch {
      /* ignore */
    }
  };
  // Keep these lists in step with COLLS, PRESETS and BGS in explorer/build.mjs (build-time first screen).
  const COLLS = [
    ['all', 'All'],
    ['outline', 'Technology Outline'],
    ['duotone', 'Premium Duotone'],
    ['filled', 'Filled'],
    ['core', 'DXBMARK Core'],
    ['lucide', 'Lucide names'],
  ];
  const PRESETS = [
    ['brand', 'Brand'],
    ['mono', 'Mono'],
    ['custom', 'Custom'],
  ];
  const BGS = [
    ['light', 'Light'],
    ['dark', 'Dark'],
  ];
  let CAT = null,
    ALL = [],
    VIEW = [];
  const colours = () => {
    const dark = S.bg === 'dark';
    if (S.preset === 'mono') {
      const c = dark ? '#FFFFFF' : '#111111';
      return { p: c, s: c };
    }
    if (S.preset === 'custom') return { p: S.pc, s: S.sc };
    return { p: dark ? '#FFFFFF' : '#0A1F46', s: '#F97E1B' };
  };
  // Option groups: radio buttons with roving focus (arrow keys move and select, as in a native radio group).
  const seg = (el, list, key, cb) => {
    el.innerHTML = list
      .map(
        ([v, l]) =>
          `<button type="button" role="radio" data-v="${esc(v)}" aria-checked="${S[key] === v}" tabindex="${S[key] === v ? 0 : -1}">${esc(l)}</button>`,
      )
      .join('');
    const pick = (b, focus) => {
      S[key] = b.dataset.v;
      seg(el, list, key, cb);
      if (focus) el.querySelector(`[data-v="${b.dataset.v}"]`).focus();
      cb();
    };
    // The buttons are redrawn on every pick, so focus moves to the new button for the chosen option; otherwise a
    // mouse or touch pick would drop focus to the page and keyboard users would lose their place.
    el.onclick = (e) => {
      const b = e.target.closest('button');
      if (b) pick(b, true);
    };
    el.onkeydown = (e) => {
      const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!k) return;
      e.preventDefault();
      const bs = [...el.querySelectorAll('button')];
      const i = bs.indexOf(document.activeElement);
      pick(bs[(i + k + bs.length) % bs.length], true);
    };
  };
  function build() {
    const cats = CAT.categories;
    const out = [];
    for (const [name, ci, tags, ps, r, fl, cls] of CAT.icons) {
      const C = pascal(name);
      const data = { id: name, o: nodes(ps), ...(r ? { r: { a: r[0], f: r[1] } } : {}) };
      out.push({ name, comp: C, cat: cats[ci], tags, data, cls, luc: CAT.lucide[C] || [], kind: 'tabler' });
      if (fl)
        out.push({
          name: name + '-filled',
          comp: C + 'Filled',
          cat: cats[ci],
          tags,
          data: { id: name + '-filled', fl: nodes(fl) },
          cls: 'filled',
          luc: [],
          kind: 'filled',
        });
    }
    for (const [C, label, cat, tabler, r, id] of CAT.core) {
      const src = CAT.icons.find((i) => i[0] === tabler);
      out.push({
        name: label,
        comp: C,
        cat: 'DXBMARK Core: ' + cat,
        tags: tabler + ' dxbmark core',
        data: { id, o: nodes(src[3]), r: { a: r[0], f: r[1] }, ...(src[5] ? { fl: nodes(src[5]) } : {}) },
        cls: 'manual',
        luc: CAT.lucide[C] || [],
        kind: 'core',
        tabler,
      });
    }
    return out;
  }
  const variantFor = (it) =>
    S.coll === 'duotone' || it.kind === 'core' ? 'duotone' : it.kind === 'filled' ? 'filled' : 'outline';
  const KIND = { filled: 'Filled', core: 'Core' };
  // What each collection contains, from the catalogue's own counts (the same numbers the landing page shows).
  function note() {
    if (!CAT) return '';
    const c = CAT.counts,
      d = CAT.duotone;
    return {
      all: `${fmt(ALL.length)} entries: ${fmt(c.outline)} outline, ${fmt(c.filled)} filled and ${fmt(c.dxbmarkCore)} DXBMARK Core icons, ${fmt(c.outline + c.dxbmarkCore)} distinct base icons.`,
      outline: `Every Tabler outline icon, drawn on the 24 px grid.`,
      duotone: `${fmt(d.eligible)} outline icons with a Premium Duotone style: ${fmt(d.twoColour)} two-colour, ${fmt(d.tintOnly)} tint and ${fmt(d.singleColourAlternative)} single-colour. Brand marks are not recoloured, so they are not in this collection.`,
      filled: `Filled Tabler icons. Each is its own component, such as IconHomeFilled.`,
      core: `DXBMARK service icons, in outline and duotone. Some also have a filled variant.`,
      lucide: `Icons that answer to a Lucide name. Check geometry and meaning before replacing icons.`,
    }[S.coll];
  }
  const changed = () =>
    S.q.trim() !== '' || Object.keys(DEFAULTS).some((k) => k !== 'q' && String(S[k]) !== String(DEFAULTS[k]));
  function filter() {
    const q = S.q.trim().toLowerCase();
    VIEW = ALL.filter((it) => {
      if (S.coll === 'outline' && it.kind !== 'tabler') return false;
      if (S.coll === 'duotone' && !(it.kind === 'tabler' && it.data.r)) return false;
      if (S.coll === 'filled' && it.kind !== 'filled') return false;
      if (S.coll === 'core' && it.kind !== 'core') return false;
      if (S.coll === 'lucide' && !it.luc.length) return false;
      if (S.cat && it.cat !== S.cat && !(S.cat === 'DXBMARK Core' && it.kind === 'core')) return false;
      return (
        !q ||
        it.name.includes(q) ||
        it.comp.toLowerCase().includes(q) ||
        it.tags.includes(q) ||
        it.cat.toLowerCase().includes(q) ||
        it.luc.some((l) => l.toLowerCase().includes(q))
      );
    });
    // Best matches first: an exact name, then names that start with the query, then names that contain it, then
    // matches on tags, category or Lucide names. The sort is stable, so each group keeps the catalogue order.
    if (q) {
      const rank = (it) =>
        it.name === q || it.comp.toLowerCase() === q || it.luc.some((l) => l.toLowerCase() === q)
          ? 0
          : it.name.startsWith(q)
            ? 1
            : it.name.includes(q)
              ? 2
              : 3;
      VIEW = VIEW.map((it) => [rank(it), it])
        .sort((a, b) => a[0] - b[0])
        .map(([, it]) => it);
    }
    S.active = Math.min(S.active, Math.max(0, VIEW.length - 1));
    $('count').textContent = `${fmt(VIEW.length)} icons shown`;
    $('note').textContent = note();
    $('empty').hidden = VIEW.length > 0;
    $('viewport').hidden = VIEW.length === 0;
    $('reset').disabled = !changed();
    layout();
    $('viewport').scrollTop = 0;
    // Observable applied state for tests and assistive tooling: the query the grid now shows.
    $('viewport').dataset.query = q;
    render();
  }
  let cols = 1,
    cw = 100,
    rh = 80;
  function layout() {
    const w = $('viewport').clientWidth || 800;
    cw = Math.max(104, S.size * 2 + 48);
    cols = Math.max(1, Math.floor(w / cw));
    rh = S.size + 64;
    $('spacer').style.height = Math.ceil(VIEW.length / cols) * rh + 'px';
    $('grid').style.gridTemplateColumns = `repeat(${cols},minmax(0,1fr))`;
    $('grid').style.gridAutoRows = rh + 'px';
    $('grid').setAttribute('aria-rowcount', Math.ceil(VIEW.length / cols));
  }
  let openIndex = -1;
  function render() {
    if (!CAT) return; // keep the build-time first screen until the catalogue has loaded
    const vp = $('viewport');
    const first = Math.max(0, Math.floor(vp.scrollTop / rh) - 2);
    const last = Math.min(Math.ceil(VIEW.length / cols), Math.ceil((vp.scrollTop + vp.clientHeight) / rh) + 2);
    const { p, s } = colours();
    const dark = S.bg === 'dark';
    const parts = [];
    for (let i = first * cols; i < Math.min(VIEW.length, last * cols); i++) {
      if (i % cols === 0)
        parts.push(`${i ? '</div>' : ''}<div role="row" aria-rowindex="${i / cols + 1}" style="display:contents">`);
      const it = VIEW[i];
      const svg = toSvg(it.data, {
        size: S.size,
        strokeWidth: S.stroke,
        variant: variantFor(it),
        color: p,
        primaryColor: p,
        secondaryColor: s,
        quiet: true,
      });
      const kind = S.coll === 'all' && KIND[it.kind] ? KIND[it.kind] : '';
      // The variant tag is part of the name, after the icon name, in the order it is read on screen.
      parts.push(
        `<button type="button" class="cell${dark ? ' darkbg' : ''}" role="gridcell" data-i="${i}" tabindex="${i === S.active ? 0 : -1}" aria-selected="${i === openIndex}" aria-label="${esc(it.name)}${kind ? ' ' + kind : ''} (${esc(it.comp)})" data-tip="${esc(it.name)}"><span class="glyph">${svg}</span><span class="nm">${esc(it.name)}</span>${kind ? `<span class="tag"> ${kind}</span>` : ''}</button>`,
      );
    }
    if (parts.length) parts.push('</div>');
    if (parts[0] && parts[0].startsWith('</div>')) parts[0] = parts[0].slice(6);
    const g = $('grid');
    if (g.classList.contains('pre')) {
      g.removeAttribute('class');
      g.removeAttribute('aria-hidden');
    }
    // Redrawing replaces the cells: keep keyboard focus on the active icon (a resize or the inspector closing
    // redraws the grid while a cell has focus).
    const hadFocus = g.contains(document.activeElement);
    g.style.top = first * rh + 'px';
    g.innerHTML = parts.join('');
    initTooltips(g);
    if (hadFocus) g.querySelector(`[data-i="${S.active}"]`)?.focus({ preventScroll: true });
  }
  // keyboard: arrows move, Home/End, PageUp/Down, Enter opens
  $('grid').addEventListener('keydown', (e) => {
    const map = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowDown: cols,
      ArrowUp: -cols,
      PageDown: cols * 5,
      PageUp: -cols * 5,
    };
    let n = S.active;
    if (e.key in map) n += map[e.key];
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = VIEW.length - 1;
    else return;
    e.preventDefault();
    S.active = Math.max(0, Math.min(VIEW.length - 1, n));
    const row = Math.floor(S.active / cols);
    const vp = $('viewport');
    if (row * rh < vp.scrollTop) vp.scrollTop = row * rh;
    else if ((row + 1) * rh > vp.scrollTop + vp.clientHeight) vp.scrollTop = (row + 1) * rh - vp.clientHeight;
    render();
    $('grid').querySelector(`[data-i="${S.active}"]`)?.focus();
  });
  $('grid').addEventListener('click', (e) => {
    const b = e.target.closest('.cell');
    // Cells drawn at build time carry no index and do nothing until the catalogue has loaded.
    if (b && b.dataset.i !== undefined) {
      S.active = +b.dataset.i;
      open(VIEW[S.active], b);
    }
  });
  $('viewport').addEventListener('scroll', () => requestAnimationFrame(render), { passive: true });
  new ResizeObserver(() => {
    if (CAT) {
      layout();
      render();
    }
  }).observe($('viewport'));

  // ---- inspector: a side panel on wide screens, a modal sheet on narrow ones
  const narrow = window.matchMedia('(max-width: 1023px)');
  let cur = null,
    curVar = 'outline',
    fwTab = 'react',
    opener = null;
  const VL = { outline: 'Technology Outline', duotone: 'Premium Duotone', filled: 'Filled' };
  const fileFor = (it, v) => {
    const id = it.data.id;
    if (it.kind === 'core') return { dir: 'dxbmark', file: `${id}.${v === 'duotone' ? 'duotone' : 'outline'}.svg` };
    return { dir: v === 'filled' ? 'filled' : v === 'duotone' ? 'duotone' : 'outline', file: `${id.replace(/-filled$/, '')}.svg` };
  }; // prettier-ignore
  // Exports follow the current settings: size, stroke and colours as shown in the preview.
  const svgFor = (v, size = S.size) => {
    const { p, s } = colours();
    return toSvg(cur.data, {
      size,
      strokeWidth: S.stroke,
      variant: v,
      color: p,
      primaryColor: p,
      secondaryColor: s,
      quiet: true,
    }).replace(/ class="[^"]*"| aria-hidden="true"| focusable="false"/g, '');
  };
  const custom = () => !(S.preset === 'brand' && S.bg === 'light');
  function codeFor(fw) {
    const { p, s } = colours();
    const { dir, file } = fileFor(cur, curVar);
    return snippet(fw, {
      component: cur.comp,
      data: dataName(cur.comp),
      id: cur.data.id,
      file,
      dir,
      variant: curVar,
      core: cur.kind === 'core',
      size: S.size,
      strokeWidth: S.stroke,
      colours: custom() ? { primary: p, secondary: s } : null,
      title: cur.kind === 'core' ? cur.name : '',
    });
  }
  function drawCode() {
    const f = FRAMEWORKS.find((x) => x.id === fwTab);
    const src = codeFor(fwTab);
    $('code').innerHTML = highlight(src, f.lang);
    $('code').dataset.source = src;
    $('code-name').textContent = f.name;
    $('code-file').textContent = f.file;
    $('code-lang').textContent = { tsx: 'TSX', ts: 'TypeScript', js: 'JavaScript', vue: 'Vue', svelte: 'Svelte', astro: 'Astro', html: 'HTML' }[f.lang] || f.lang; // prettier-ignore
    const chip = document.querySelector(`#xfw-tab-${fwTab} .dx-mark-chip`);
    $('code-mark').replaceChildren(chip ? chip.cloneNode(true) : '');
    $('xfw-panel').setAttribute('aria-labelledby', `xfw-tab-${fwTab}`);
  }
  function drawDetail() {
    const vs = variantsOf(cur.data);
    if (!vs.includes(curVar)) curVar = vs[0];
    $('dtitle').textContent = cur.comp;
    $('dkind').textContent = cur.kind === 'core' ? 'DXBMARK Core' : cur.kind === 'filled' ? 'Tabler Filled' : 'Tabler';
    $('dname').textContent = cur.name;
    const { p, s } = colours();
    $('dprev').className = 'dprev' + (S.bg === 'dark' ? ' darkbg' : '');
    $('dprev').innerHTML = toSvg(cur.data, { size: 120, strokeWidth: S.stroke, variant: curVar, color: p, primaryColor: p, secondaryColor: s, quiet: true }); // prettier-ignore
    $('dvar').innerHTML = vs
      .map((v) => `<button type="button" role="radio" data-v="${v}" aria-checked="${v === curVar}" tabindex="${v === curVar ? 0 : -1}">${VL[v]}</button>`)
      .join(''); // prettier-ignore
    drawCode();
    const { dir, file } = fileFor(cur, curVar);
    const rows = [
      ['Variant', VL[curVar]],
      ['Category', esc(cur.cat)],
      ['React', `<code>${esc(cur.comp)}</code>`],
      ['Data', `<code>${esc(dataName(cur.comp))}</code>`],
      ['SVG file', `<code>dist/svg/${esc(dir)}/${esc(file)}</code>`],
      ['Package', `@dxbmark/icons ${esc(CAT.version)}`],
      [
        'Source',
        cur.kind === 'core'
          ? `DXBMARK Core, geometry from Tabler "${esc(cur.tabler)}"`
          : `Tabler Icons ${esc(CAT.tabler)}, icon "${esc(cur.name.replace(/-filled$/, ''))}"`,
      ],
      ['Duotone role', cur.data.r ? esc(cur.cls) : 'Not available (brand mark, kept as drawn)'],
      [
        'Licence',
        'MIT. DXBMARK library code, DXBMARK Core artwork and Premium Duotone colour roles: Copyright (c) 2026 DXBMARK LLC. Icon geometry from Tabler Icons: Copyright (c) 2020-2026 Paweł Kuna.',
      ],
    ];
    if (cur.cat === 'Brand') rows.push(['Trademark', 'Depicts a third-party brand. Use only to refer to that brand.']);
    if (cur.luc.length) rows.push(['Lucide names', esc(cur.luc.join(', '))]);
    $('prov').innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('');
  }
  function syncInspectorControls() {
    for (const [id, k] of [['isize', 'size'], ['istroke', 'stroke'], ['size', 'size'], ['stroke', 'stroke']]) {
      $(id).value = S[k];
      $(id + 'v').textContent = S[k];
    } // prettier-ignore
    for (const [id, k] of [
      ['ipc', 'pc'],
      ['isc', 'sc'],
      ['pc', 'pc'],
      ['sc', 'sc'],
    ])
      $(id).value = S[k];
    seg($('ibg'), BGS, 'bg', onBg);
    seg($('bg'), BGS, 'bg', onBg);
    seg($('preset'), PRESETS, 'preset', onPreset);
  }
  const modal = () => narrow.matches;
  // Filters drawer on narrow screens.
  function drawer(on) {
    $('filters').classList.toggle('open', on);
    $('filters-open').setAttribute('aria-expanded', String(on));
    $('backdrop').hidden = !on;
    document.body.classList.toggle('sheet-open', on);
    if (on) $('filters').querySelector('button:not([disabled]),select,input')?.focus();
    else $('filters-open').focus();
  }
  function open(it, from) {
    cur = it;
    opener = from;
    openIndex = S.active;
    curVar = variantFor(it);
    const d = $('detail');
    d.hidden = false;
    d.setAttribute('aria-modal', String(modal()));
    $('backdrop').hidden = !modal();
    document.body.classList.toggle('sheet-open', modal());
    $('dmsg').textContent = '';
    syncInspectorControls();
    drawDetail();
    render();
    $('dclose').focus();
  }
  function close() {
    $('detail').hidden = true;
    $('backdrop').hidden = true;
    document.body.classList.remove('sheet-open');
    openIndex = -1;
    render();
    if (opener && document.body.contains(opener)) opener.focus();
    else $('grid').querySelector(`[data-i="${S.active}"]`)?.focus();
  }
  $('dclose').onclick = close;
  $('backdrop').onclick = () => ($('filters').classList.contains('open') ? drawer(false) : close());
  $('dvar').onclick = (e) => {
    const b = e.target.closest('button');
    if (b) {
      curVar = b.dataset.v;
      drawDetail();
      $('dvar').querySelector(`[data-v="${curVar}"]`)?.focus();
    }
  };
  initTabs($('xfw-tabs'), (t) => {
    fwTab = t.dataset.fw;
    if (cur) drawCode();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('filters').classList.contains('open') && !$('detail').hidden) {
      e.preventDefault();
      close();
      return;
    }
    // The sheet on narrow screens is modal: keep focus inside it.
    if (e.key === 'Tab' && !$('detail').hidden && modal()) {
      const f = [...$('detail').querySelectorAll('button,input,select,[tabindex="0"]')].filter(
        (x) => !x.disabled && x.offsetParent !== null && x.tabIndex >= 0,
      );
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) {
        e.preventDefault();
        f[f.length - 1].focus();
      } else if (!e.shiftKey && i === f.length - 1) {
        e.preventDefault();
        f[0].focus();
      }
    }
  });
  const say = (t) => {
    $('dmsg').textContent = t;
  };
  $('cpsvg').onclick = () => copyWithFeedback($('cpsvg'), svgFor(curVar), 'SVG');
  $('cpimp').onclick = () => copyWithFeedback($('cpimp'), `import { ${cur.comp} } from '@dxbmark/icons';`, 'Import');
  $('cpcode').onclick = () => copyWithFeedback($('cpcode'), $('code').dataset.source, 'Code');
  let dl = null;
  window.claude
    ?.use?.('downloads')
    .then((d) => {
      dl = d;
    })
    .catch(() => {});
  async function saveFile(filename, data) {
    if (dl) {
      try {
        await dl.save({ filename, data });
        say(filename + ' saved.');
      } catch (e) {
        say(e && e.code === 'declined' ? 'Download cancelled.' : 'Downloads are not available in this view.');
      }
      return;
    }
    try {
      const url = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type: 'image/svg+xml' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      say(filename + ' downloaded.');
      announce(filename + ' downloaded');
    } catch {
      say('Downloads are not available in this view.');
    }
  }
  const fname = (ext) => `${cur.data.id}-${curVar}.${ext}`;
  $('dlsvg').onclick = () => saveFile(fname('svg'), svgFor(curVar) + '\n');
  $('dlpng').onclick = () => {
    // A real raster at four times the chosen size (at least 128 px), from the same SVG as Copy SVG.
    const px = Math.max(128, S.size * 4);
    const img = new Image();
    const url = URL.createObjectURL(new Blob([svgFor(curVar, px)], { type: 'image/svg+xml' }));
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = c.height = px;
      c.getContext('2d').drawImage(img, 0, 0, px, px);
      URL.revokeObjectURL(url);
      c.toBlob((b) => (b ? saveFile(fname('png'), b) : say('PNG could not be made here.')), 'image/png');
    };
    img.onerror = () => say('PNG could not be made here.');
    img.src = url;
  };

  // ---- filters
  function redraw() {
    save();
    $('reset').disabled = !changed();
    render();
    if (cur && !$('detail').hidden) drawDetail();
  }
  function onPreset() {
    syncInspectorControls();
    redraw();
  }
  function onBg() {
    syncInspectorControls();
    redraw();
  }
  function setSize(v) {
    S.size = +v;
    syncInspectorControls();
    save();
    layout();
    redraw();
  }
  function setStroke(v) {
    S.stroke = +v;
    syncInspectorControls();
    redraw();
  }
  function setColour(k, v) {
    S[k] = v;
    S.preset = 'custom';
    syncInspectorControls();
    redraw();
  }
  function controls() {
    seg($('coll'), COLLS, 'coll', () => {
      save();
      filter();
    });
    syncInspectorControls();
    $('size').oninput = (e) => setSize(e.target.value);
    $('isize').oninput = (e) => setSize(e.target.value);
    $('stroke').oninput = (e) => setStroke(e.target.value);
    $('istroke').oninput = (e) => setStroke(e.target.value);
    for (const [id, k] of [['pc', 'pc'], ['sc', 'sc'], ['ipc', 'pc'], ['isc', 'sc']]) $(id).oninput = (e) => setColour(k, e.target.value); // prettier-ignore
    let t;
    // Observable search state: data-pending while the debounced query waits, data-query once it is applied.
    $('q').oninput = (e) => {
      clearTimeout(t);
      $('viewport').dataset.pending = 'true';
      t = setTimeout(() => {
        delete $('viewport').dataset.pending;
        S.q = e.target.value;
        filter();
      }, 120);
    };
    $('cat').onchange = (e) => {
      S.cat = e.target.value;
      filter();
    };
    const reset = () => {
      Object.assign(S, DEFAULTS);
      $('q').value = '';
      $('cat').value = '';
      seg($('coll'), COLLS, 'coll', () => {
        save();
        filter();
      });
      syncInspectorControls();
      save();
      filter();
      announce('Filters reset. ' + $('count').textContent);
    };
    $('reset').onclick = reset;
    $('empty-reset').onclick = () => {
      reset();
      $('q').focus();
    };
    $('filters-open').onclick = () => drawer(true);
    $('filters-close').onclick = () => drawer(false);
    // Escape closes the open drawer wherever focus is, as the inspector sheet does.
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && $('filters').classList.contains('open')) {
        e.preventDefault();
        drawer(false);
      }
    });
  }
  controls();
  // Loading state: the count line and the grid area are marked busy until the catalogue is ready or has
  // failed, so assistive technology announces the result once instead of every progress step.
  const ready = () => {
    for (const id of ['count', 'viewport']) $(id).removeAttribute('aria-busy');
  };
  (async () => {
    try {
      const res = await fetch('catalogue.json');
      if (!res.ok) throw new Error(String(res.status));
      // Read in one piece: a streamed read (body.getReader) is reported to browser tooling as an aborted request.
      const size = Number(res.headers.get('content-length')) || 0;
      if (size) $('count').textContent = `Loading the catalogue (${(size / 1e6).toFixed(1)} MB)…`;
      CAT = JSON.parse(new TextDecoder().decode(await res.arrayBuffer()));
    } catch {
      // The build-time icons stay visible but inert (aria-hidden, no buttons), and the message says why.
      $('count').textContent = 'The icon catalogue could not be loaded. Check your connection and reload the page.';
      $('count').classList.add('error');
      ready();
      return;
    }
    ALL = build();
    filter();
    ready();
  })();
}
