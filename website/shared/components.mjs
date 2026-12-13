/* DXBMARK Icons website: shared components written into pages at build time (landing page and Icon Explorer).
 * ui.js gives them their behaviour; ui.css their look. */
import { FRAMEWORKS, PACKAGE_MANAGERS, MARKS } from './frameworks.js';
import { highlight, escapeHtml as esc } from './highlight.js';
import { markSvg } from './marks.mjs';

const COPY_ICON = `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7m0 2.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667z"/><path d="M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1"/></svg>`;

export const markChip = (slugs, size = 20) =>
  `<span class="dx-mark-chip">${slugs.map((s) => markSvg(s, size)).join('')}</span>`;

/** A copy button. target: the id of the element whose text it copies (optional; ui.js may wire it itself). */
export function copyButton({ target, what = 'Code', label = 'Copy', attrs = '' } = {}) {
  const from = target ? ` data-copy-from="#${esc(target)}" data-copy-what="${esc(what)}"` : '';
  return `<button type="button" class="dx-btn"${from} ${attrs}>${COPY_ICON}<span data-copy-label>${esc(label)}</span></button>`;
}

/** Package manager switcher: four marked tabs, the command, and Copy. npm is selected until ui.js restores the
 * reader's saved choice. id: a unique prefix for this switcher on the page. */
export function pmSwitch(id, { label = 'Package manager' } = {}) {
  const tabs = PACKAGE_MANAGERS.map((pm, i) => {
    const on = i === 0;
    return `<button type="button" role="tab" class="dx-tab" id="${id}-${pm.id}" data-pm="${pm.id}" data-command="${esc(pm.command)}" aria-selected="${on}" tabindex="${on ? 0 : -1}" aria-controls="${id}-cmd" data-tip="${esc(pm.name)}">${markChip([pm.mark], 18)}<span class="dx-tab-label">${esc(pm.name)}</span></button>`;
  }).join('');
  return `<div class="dx-pm" data-pm-switch data-pm="npm">
<div class="dx-tabs" role="tablist" aria-label="${esc(label)}" data-shared-panel>${tabs}</div>
<div class="dx-pm-cmd" id="${id}-cmd" role="tabpanel" aria-labelledby="${id}-npm"><code data-pm-cmd>${esc(PACKAGE_MANAGERS[0].command)}</code>${copyButton({ attrs: 'data-pm-copy aria-label="Copy install command"' })}</div>
</div>`;
}

/** Framework tabs: one marked tab per framework, in one row at desktop widths. compact: icon only, with the name in
 * the tooltip, the accessible name and the panel header. */
export function frameworkTabs(id, { selected = FRAMEWORKS[0].id, compact = true, label = 'Framework', panels = 'shared' } = {}) {
  const each = panels === 'each';
  const tabs = FRAMEWORKS.map((fw) => {
    const on = fw.id === selected;
    const tip = fw.marks.length > 1 ? fw.marks.map((m) => MARKS[m].title).join(' and ') : fw.name;
    const controls = each ? `${id}-panel-${fw.id}` : `${id}-panel`;
    return `<button type="button" role="tab" class="dx-tab" id="${id}-tab-${fw.id}" data-fw="${fw.id}" aria-selected="${on}" tabindex="${on ? 0 : -1}" aria-controls="${controls}" data-tip="${esc(tip)}">${markChip(fw.marks, 20)}<span class="dx-tab-label">${esc(fw.name)}</span></button>`;
  }).join('');
  return `<div class="dx-tabs${compact ? ' dx-tabs-compact' : ''}" role="tablist" id="${id === 'fw' ? 'framework-tabs' : `${id}-tabs`}" aria-label="${esc(label)}"${each ? '' : ' data-shared-panel'}>${tabs}</div>`;
}; // prettier-ignore

const LANG_NAMES = {
  tsx: 'TSX',
  ts: 'TypeScript',
  js: 'JavaScript',
  vue: 'Vue',
  svelte: 'Svelte',
  astro: 'Astro',
  html: 'HTML',
  sh: 'Shell',
  jsx: 'JSX',
  css: 'CSS',
};
export const langName = (l) => LANG_NAMES[l] || l.toUpperCase();

/** The code panel header and body for one framework example, already highlighted. */
export function codePanelInner(fw, code, { codeId, foot = '' } = {}) {
  return `<div class="dx-code-head"><div class="dx-code-title">${markChip(fw.marks, 20)}<span class="dx-code-name" data-code-name>${esc(fw.name)}</span><span class="dx-code-file" data-code-file>${esc(fw.file)}</span><span class="dx-code-lang" data-code-lang>${esc(langName(fw.lang))}</span></div>${copyButton({ target: codeId, what: `${fw.name} example`, attrs: 'data-code-copy' })}</div>
<pre class="dx-code-body" tabindex="0" aria-label="${esc(fw.name)} example, ${esc(fw.file)}"><code id="${esc(codeId)}" data-code-text>${highlight(code, fw.lang)}</code></pre>${foot ? `<div class="dx-code-foot">${foot}</div>` : ''}`;
}
