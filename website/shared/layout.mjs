/* DXBMARK Icons website: the shared header, footer and early theme script, written into the landing page and the
 * Icon Explorer at build time (scripts/build-site.mjs, explorer/build.mjs). base: path from the page to the site
 * root ('' for the landing page, '../' for /explorer/). current: 'home' | 'explorer'. */

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);

/** Runs before first paint: the saved theme (light unless dark was chosen) and the removal of the retired motion
 * setting, so an old "paused" choice can never switch the default motion off. */
export const THEME_SCRIPT = `<script>try{var t=localStorage.getItem('dx-theme');document.documentElement.dataset.theme=t==='dark'?'dark':'light';localStorage.removeItem('dx-motion')}catch(e){}</script>`;

export function header({ base = '', current = 'home', moon = '', sun = '' } = {}) {
  const link = (href, label, key) =>
    `<a href="${esc(href)}"${current === key ? ' aria-current="page"' : ''}>${esc(label)}</a>`;
  return `<header class="dx-header">
  <div class="dx-header-row">
    <a class="dx-brand" href="${esc(base || './')}"><img class="dx-logo-light" src="${esc(base)}assets/dxbmark-horizontal-light.webp" width="480" height="114" alt="DXBMARK"><img class="dx-logo-dark" src="${esc(base)}assets/dxbmark-horizontal-dark.webp" width="480" height="114" alt="DXBMARK"><span>Icons</span></a>
    <nav class="dx-nav" aria-label="Main navigation">${link(base + '#collections', 'Collections', 'collections')}${link(base + 'explorer/', 'Explorer', 'explorer')}${link(base + '#developers', 'Developers', 'developers')}${link(base + 'storybook/', 'Storybook', 'storybook')}<a href="https://github.com/DXBMARK/icons">GitHub</a></nav>
    <button type="button" class="dx-theme" id="theme" aria-pressed="false" aria-label="Switch to dark theme" data-tip="Switch theme"><span class="dx-when-light" aria-hidden="true">${moon}</span><span class="dx-when-dark" aria-hidden="true">${sun}</span></button>
  </div>
</header>`;
}

export function footer({ base = '', version = '', tabler = '', live = false } = {}) {
  return `<footer class="dx-footer">
  <div class="dx-footer-row">
    <a class="dx-brand" href="${esc(base || './')}"><img class="dx-logo-light" src="${esc(base)}assets/dxbmark-horizontal-light.webp" width="480" height="114" alt="DXBMARK"><img class="dx-logo-dark" src="${esc(base)}assets/dxbmark-horizontal-dark.webp" width="480" height="114" alt="DXBMARK"><span>Icons</span></a>
    <nav class="dx-footer-nav" aria-label="Footer">
      <a href="${esc(base)}explorer/">Explorer</a><a href="${esc(base)}#developers">Developers</a><a href="${esc(base)}storybook/">Storybook</a><a href="https://github.com/DXBMARK/icons">GitHub</a><a href="https://www.npmjs.com/package/@dxbmark/icons">npm</a><a href="https://www.dxbmark.com/">DXBMARK</a>
    </nav>
  </div>
  <p class="dx-footer-note">DXBMARK Icons ${esc(version)}${live ? '' : ''} · MIT. Tabler Icons ${esc(tabler)} © 2020–2026 Paweł Kuna. Duotone roles and Core service names by DXBMARK LLC. Framework and package manager marks are trademarks of their owners, drawn from Simple Icons (CC0). <a href="https://github.com/DXBMARK/icons/blob/main/LICENSE">Licence</a> · <a href="https://github.com/DXBMARK/icons/blob/main/THIRD_PARTY_NOTICES.md">Notices</a> · <a href="https://github.com/DXBMARK/icons/blob/main/SUPPORT.md">Support</a></p>
</footer>`;
}
