/* DXBMARK Icons website: the shared page header, footer and early theme script for pages built outside the landing
 * page (the Icon Explorer). The landing page keeps its own approved header with the same look (ui.css .dx-header
 * matches website/style.css .topbar). base: path from the page to the site root ('../' for /explorer/). */

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);

/** Runs before first paint on every page: the saved theme (light unless dark was chosen), and removal of the retired
 * Pause motion setting, so an old "paused" choice can never switch the default motion off. */
export const THEME_SCRIPT = `<script>try{var t=localStorage.getItem('dx-theme');document.documentElement.dataset.theme=t==='dark'?'dark':'light';localStorage.removeItem('dx-motion')}catch(e){}</script>`;

const logo = (base) =>
  `<img class="dx-logo-light" src="${esc(base)}assets/dxbmark-horizontal-light.webp" width="480" height="114" alt="DXBMARK"><img class="dx-logo-dark" src="${esc(base)}assets/dxbmark-horizontal-dark.webp" width="480" height="114" alt="DXBMARK">`;

/** moon, sun: SVG markup drawn by the package renderer at build time. */
export function header({ base = '../', current = '', moon = '', sun = '' } = {}) {
  const links = [
    [`${base}#collections`, 'Collections', 'collections'],
    [`${base}explorer/`, 'Explorer', 'explorer'],
    [`${base}#developers`, 'Docs', 'docs'],
    [`${base}storybook/`, 'Storybook', 'storybook'],
  ]
    .map(([h, l, k]) => `<a href="${esc(h)}"${k === current ? ' aria-current="page"' : ''}>${esc(l)}</a>`)
    .join('');
  return `<header class="dx-header"><div class="dx-header-row"><a class="dx-brand" href="${esc(base)}">${logo(base)}<span>Icons</span></a><nav class="dx-nav" aria-label="Main navigation">${links}<a href="https://github.com/DXBMARK/icons">GitHub</a></nav><button type="button" class="dx-theme" id="theme" data-theme-toggle aria-pressed="false" aria-label="Switch to dark theme"><span class="dx-when-light" aria-hidden="true">${moon}</span><span class="dx-when-dark" aria-hidden="true">${sun}</span></button></div></header>`;
}

export function footer({ base = '../', note = '' } = {}) {
  return `<footer class="dx-footer"><div class="dx-footer-row"><a class="dx-brand" href="${esc(base)}">${logo(base)}<span>Icons</span></a><nav class="dx-footer-nav" aria-label="Footer"><a href="${esc(base)}">Home</a><a href="${esc(base)}#developers">Docs</a><a href="${esc(base)}storybook/">Storybook</a><a href="https://github.com/DXBMARK/icons">GitHub</a><a href="https://www.npmjs.com/package/@dxbmark/icons">npm</a><a href="https://www.dxbmark.com/">DXBMARK</a></nav></div><p class="dx-footer-note" id="foot">${note}</p></footer>`;
}
