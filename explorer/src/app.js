/* DXBMARK Icon Explorer. Renders with the package's own core renderer (render.js), from local catalogue.json. */
import { toSvg, variantsOf } from './render.js';
// Page theme, shared with the landing page through localStorage 'dx-theme'. Light unless dark was chosen.
{
  const b = document.getElementById('theme');
  const sync = () => {
    const dark = document.documentElement.dataset.theme === 'dark';
    b.setAttribute('aria-pressed', String(dark));
    b.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  };
  b?.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('dx-theme', next);
    } catch {
      /* storage unavailable */
    }
    sync();
  });
  if (b) sync();
}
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
  const S = {
    coll: 'all',
    cat: '',
    q: '',
    size: 32,
    stroke: 2,
    preset: 'brand',
    pc: '#0A1F46',
    sc: '#F97E1B',
    bg: 'light',
    active: 0,
  };
  try {
    Object.assign(S, JSON.parse(localStorage.getItem('dxi-explorer') || '{}'), { q: '', active: 0 });
  } catch {
    /* storage unavailable */
  }
  const save = () => {
    try {
      localStorage.setItem(
        'dxi-explorer',
        JSON.stringify({
          coll: S.coll,
          size: S.size,
          stroke: S.stroke,
          preset: S.preset,
          pc: S.pc,
          sc: S.sc,
          bg: S.bg,
        }),
      );
    } catch {
      /* ignore */
    }
  };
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
  const seg = (el, list, key, cb, role = 'radio') => {
    el.innerHTML = list
      .map(
        ([v, l]) =>
          `<button type="button" role="${role}" data-v="${esc(v)}" aria-${role === 'tab' ? 'selected' : 'checked'}="${S[key] === v}">${esc(l)}</button>`,
      )
      .join('');
    el.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      S[key] = b.dataset.v;
      seg(el, list, key, cb, role);
      cb();
    };
  };
  function build() {
    const cats = CAT.categories;
    const out = [];
    for (const [name, ci, tags, ps, r, fl, cls] of CAT.icons) {
      const C = pascal(name);
      const data = { id: name, o: nodes(ps), ...(r ? { r: { a: r[0], f: r[1] } } : {}) };
      const it = { name, comp: C, cat: cats[ci], tags, data, cls, luc: CAT.lucide[C] || [], kind: 'tabler' };
      out.push(it);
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
    S.active = Math.min(S.active, Math.max(0, VIEW.length - 1));
    $('count').textContent =
      `${VIEW.length.toLocaleString('en-GB')} icons shown` +
      (S.coll === 'duotone' ? '. Brand marks are not recoloured, so they are not in this collection.' : '');
    layout();
    $('viewport').scrollTop = 0;
    $('viewport').dataset.query = q;
    render();
  }
  let cols = 1,
    cw = 100,
    rh = 80;
  function layout() {
    const w = $('viewport').clientWidth || 800;
    cw = Math.max(100, S.size * 2 + 44);
    cols = Math.max(1, Math.floor(w / cw));
    rh = S.size + 52;
    $('spacer').style.height = Math.ceil(VIEW.length / cols) * rh + 'px';
    $('grid').style.gridTemplateColumns = `repeat(${cols},minmax(0,1fr))`;
    $('grid').style.gridAutoRows = rh + 'px';
    $('grid').setAttribute('aria-rowcount', Math.ceil(VIEW.length / cols));
  }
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
      parts.push(
        `<button type="button" class="cell${dark ? ' darkbg' : ''}" role="gridcell" data-i="${i}" tabindex="${i === S.active ? 0 : -1}" aria-label="${esc(it.name)} (${esc(it.comp)})">${svg}<span>${esc(it.name)}</span></button>`,
      );
    }
    if (parts.length) parts.push('</div>');
    if (parts[0] && parts[0].startsWith('</div>')) parts[0] = parts[0].slice(6);
    const g = $('grid');
    if (g.classList.contains('pre')) {
      g.removeAttribute('class');
      g.removeAttribute('aria-hidden');
    }
    g.style.top = first * rh + 'px';
    g.innerHTML = parts.join('');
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
    const b = $('grid').querySelector(`[data-i="${S.active}"]`);
    if (b) b.focus();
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
  const ro = new ResizeObserver(() => {
    if (CAT) {
      layout();
      render();
    }
  });
  ro.observe($('viewport'));
  // detail sheet
  let cur = null,
    curVar = 'outline',
    fwTab = 'react',
    opener = null;
  const FW = [
    ['react', 'React'],
    ['vue', 'Vue / Nuxt'],
    ['svelte', 'Svelte'],
    ['solid', 'Solid'],
    ['preact', 'Preact'],
    ['element', 'Web Component'],
    ['astro', 'Astro'],
    ['html', 'HTML / PHP'],
    ['rn', 'React Native'],
  ];
  function code(it, v) {
    const C = it.comp,
      D = dataName(C),
      vp = v === 'outline' || v === 'filled' ? '' : ` variant="${v}"`;
    const id = it.data.id;
    const dir = it.kind === 'core' ? 'dxbmark' : v === 'filled' ? 'filled' : v === 'duotone' ? 'duotone' : 'outline';
    const file =
      it.kind === 'core' ? `${id}.${v === 'duotone' ? 'duotone' : 'outline'}.svg` : `${id.replace(/-filled$/, '')}.svg`;
    return {
      react: `import { ${C} } from "@dxbmark/icons";\n\n<${C} size={24}${vp} title="${esc(it.name)}" />`,
      vue: `<script setup>\nimport { DxIcon } from "@dxbmark/icons/vue";\nimport { ${D} } from "@dxbmark/icons/data";\n</script>\n\n<template>\n  <DxIcon :icon="${D}"${vp} :size="24" />\n</template>`,
      svelte: `<script>\n  import { DxIcon } from "@dxbmark/icons/svelte";\n  import { ${D} } from "@dxbmark/icons/data";\n</script>\n\n<DxIcon icon={${D}}${vp} size={24} />`,
      solid: `import { DxIcon } from "@dxbmark/icons/solid";\nimport { ${D} } from "@dxbmark/icons/data";\n\n<DxIcon icon={${D}}${vp} size={24} />`,
      preact: `import { DxIcon } from "@dxbmark/icons/preact";\nimport { ${D} } from "@dxbmark/icons/data";\n\n<DxIcon icon={${D}}${vp} size={24} />`,
      element: `import { registerIcons, defineDxIcon } from "@dxbmark/icons/element";\nimport { ${D} } from "@dxbmark/icons/data";\nregisterIcons({ ${D} });\ndefineDxIcon();\n\n<dx-icon name="${id}"${v === 'duotone' ? ' variant="duotone"' : ''} size="24"></dx-icon>`,
      astro: `---\nimport DxIcon from "@dxbmark/icons/astro";\nimport { ${D} } from "@dxbmark/icons/data";\n---\n<DxIcon icon={${D}}${vp} size={24} />`,
      html: `<!-- File: node_modules/@dxbmark/icons/dist/svg/${dir}/${file} -->\n<img src="/icons/${dir}/${file}" width="24" height="24" alt="">\n\n<!-- PHP / WordPress -->\n<?php echo file_get_contents(get_theme_file_path('icons/${dir}/${file}')); ?>`,
      rn: `// Experimental: not yet device-tested\nimport { DxIcon } from "@dxbmark/icons/react-native";\nimport { ${D} } from "@dxbmark/icons/data";\n\n<DxIcon icon={${D}}${vp} size={24} accessibilityLabel="${esc(it.name)}" />`,
    };
  }
  const svgFor = (v, size = 24, forFile = false) => {
    const { p, s } = colours();
    return toSvg(cur.data, {
      size,
      strokeWidth: S.stroke,
      variant: v,
      color: p,
      primaryColor: p,
      secondaryColor: s,
      quiet: true,
      className: forFile ? undefined : undefined,
    }).replace(/ class="[^"]*"| aria-hidden="true"| focusable="false"/g, '');
  };
  function drawDetail() {
    const vs = variantsOf(cur.data);
    if (!vs.includes(curVar)) curVar = vs[0];
    $('dtitle').textContent = cur.comp;
    const { s } = colours();
    $('dprev').innerHTML =
      `<div>${toSvg(cur.data, { size: 96, strokeWidth: S.stroke, variant: curVar, color: colours().p, secondaryColor: s, quiet: true })}</div><div class="dk">${toSvg(cur.data, { size: 96, strokeWidth: S.stroke, variant: curVar, color: S.preset === 'custom' ? S.pc : '#FFFFFF', secondaryColor: s, quiet: true })}</div>`;
    const vl = { outline: 'Technology Outline', duotone: 'Premium Duotone', filled: 'Filled' };
    const vEl = $('dvar');
    vEl.innerHTML = vs
      .map((v) => `<button type="button" role="radio" data-v="${v}" aria-checked="${v === curVar}">${vl[v]}</button>`)
      .join('');
    $('code').textContent = code(cur, curVar)[fwTab];
    const fwEl = $('fw');
    fwEl.innerHTML = FW.map(
      ([k, l]) => `<button type="button" role="tab" data-v="${k}" aria-selected="${k === fwTab}">${esc(l)}</button>`,
    ).join('');
    const trademark = cur.cat === 'Brand';
    const rows = [
      ['Package', `@dxbmark/icons ${esc(CAT.version)}`],
      [
        'Source',
        cur.kind === 'core'
          ? `DXBMARK Core, geometry from Tabler "${esc(cur.tabler)}"`
          : `Tabler Icons ${esc(CAT.tabler)}, icon "${esc(cur.name.replace(/-filled$/, ''))}"`,
      ],
      [
        'Licence',
        'MIT. DXBMARK library code, DXBMARK Core artwork and Premium Duotone colour roles: Copyright (c) 2026 DXBMARK LLC. Icon geometry from Tabler Icons: Copyright (c) 2020-2026 Paweł Kuna.',
      ],
      [
        'Artwork',
        curVar === 'duotone' ? 'Unchanged Tabler geometry with DXBMARK colour roles' : 'Unmodified Tabler drawing',
      ],
      ['Duotone role', cur.data.r ? esc(cur.cls) : 'Not available (brand mark, kept as drawn)'],
      ['Category', esc(cur.cat)],
    ];
    if (trademark) rows.push(['Trademark', 'Depicts a third-party brand. Use only to refer to that brand.']);
    if (cur.luc.length) rows.push(['Lucide names', esc(cur.luc.join(', '))]);
    $('prov').innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('');
  }
  function open(it, from) {
    cur = it;
    opener = from;
    curVar = variantFor(it);
    $('detail').hidden = false;
    $('dmsg').textContent = '';
    drawDetail();
    $('dclose').focus();
  }
  function close() {
    $('detail').hidden = true;
    if (opener && document.body.contains(opener)) opener.focus();
    else {
      const b = $('grid').querySelector(`[data-i="${S.active}"]`);
      if (b) b.focus();
    }
  }
  $('dclose').onclick = close;
  $('dvar').onclick = (e) => {
    const b = e.target.closest('button');
    if (b) {
      curVar = b.dataset.v;
      drawDetail();
    }
  };
  $('fw').onclick = (e) => {
    const b = e.target.closest('button');
    if (b) {
      fwTab = b.dataset.v;
      drawDetail();
    }
  };
  document.addEventListener('keydown', (e) => {
    if ($('detail').hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    }
    if (e.key === 'Tab') {
      const f = [...$('detail').querySelectorAll('button,[tabindex="0"]')].filter((x) => !x.disabled);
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
  async function copy(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      say(label + ' copied.');
    } catch {
      say('Copy was blocked here. The text is shown in the code box.');
      $('code').textContent = text;
    }
  }
  $('cpsvg').onclick = () => copy(svgFor(curVar), 'SVG');
  $('cpimp').onclick = () => copy(`import { ${cur.comp} } from "@dxbmark/icons";`, 'React import');
  $('cpcode').onclick = () => copy($('code').textContent, 'Code');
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
    } catch {
      say('Downloads are not available in this view.');
    }
  }
  const fname = (ext) => `${cur.data.id}-${curVar}.${ext}`;
  $('dlsvg').onclick = () => saveFile(fname('svg'), svgFor(curVar) + '\n');
  $('dlpng').onclick = () => {
    const px = 512;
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
  // controls
  function controls() {
    seg($('coll'), COLLS, 'coll', () => {
      save();
      filter();
    });
    seg($('preset'), PRESETS, 'preset', () => {
      save();
      render();
      if (cur && !$('detail').hidden) drawDetail();
    });
    seg($('bg'), BGS, 'bg', () => {
      save();
      render();
    });
    $('size').value = S.size;
    $('sizev').textContent = S.size;
    $('stroke').value = S.stroke;
    $('strokev').textContent = S.stroke;
    $('pc').value = S.pc;
    $('sc').value = S.sc;
    $('size').oninput = (e) => {
      S.size = +e.target.value;
      $('sizev').textContent = S.size;
      save();
      layout();
      render();
    };
    $('stroke').oninput = (e) => {
      S.stroke = +e.target.value;
      $('strokev').textContent = S.stroke;
      save();
      render();
    };
    for (const k of ['pc', 'sc'])
      $(k).oninput = (e) => {
        S[k] = e.target.value;
        S.preset = 'custom';
        seg($('preset'), PRESETS, 'preset', () => {
          save();
          render();
        });
        save();
        render();
      };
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
  }
  controls();
  // Loading state: the count line and the grid area are marked busy until the catalogue is ready or has
  // failed, so assistive technology announces the result once instead of every progress step.
  const ready = () => {
    for (const id of ['count', 'viewport']) $(id).removeAttribute('aria-busy');
  };
  // load data with real progress
  (async () => {
    try {
      const res = await fetch('catalogue.json');
      if (!res.ok) throw new Error(String(res.status));
      const reader = res.body.getReader();
      const chunks = [];
      let got = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        got += value.length;
        $('count').textContent = `Loading the catalogue: ${(got / 1e6).toFixed(1)} MB received`;
      }
      CAT = JSON.parse(new TextDecoder().decode(await new Blob(chunks).arrayBuffer()));
    } catch {
      // The build-time icons stay visible but inert (aria-hidden, no buttons), and the message says why.
      $('count').textContent = 'The icon catalogue could not be loaded. Check your connection and reload the page.';
      ready();
      return;
    }
    ALL = build();
    $('cat').innerHTML =
      '<option value="">All categories</option><option value="DXBMARK Core">DXBMARK Core</option>' +
      CAT.categories.map((c) => `<option>${esc(c)}</option>`).join('');
    const c = CAT.counts,
      d = CAT.duotone;
    $('facts').innerHTML = [
      [c.outline, 'outline'],
      [d.eligible, 'duotone'],
      [c.filled, 'filled'],
      [c.dxbmarkCore, 'Core'],
    ]
      .map(([n, l]) => `<span><b>${Number(n).toLocaleString('en-GB')}</b>${l}</span>`)
      .join('');
    $('sub').innerHTML =
      `Every icon in <code>@dxbmark/icons ${esc(CAT.version)}</code>, built from Tabler Icons ${esc(CAT.tabler)}. Local data, no network calls.`;
    $('foot').textContent =
      `Tabler Icons ${CAT.tabler} is MIT licensed (Copyright (c) 2020-2026 Pawel Kuna). Brand icons show third-party trademarks and are not recoloured. Duotone roles: ${d.twoColour.toLocaleString('en-GB')} two-colour, ${d.tintOnly} tint, ${d.singleColourAlternative} single-colour alternative. Support: support@dxbmark.com. General enquiries: info@dxbmark.com.`;
    filter();
    ready();
  })();
}
