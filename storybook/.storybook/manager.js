import { addons } from 'storybook/manager-api';
import { dxTheme } from './dxTheme.js';

addons.setConfig({ theme: dxTheme() });

// Storybook 11 has no setting for the browser tab title: it always ends titles with "⋅ Storybook". Name the site
// instead, the same way the landing page and the Explorer do, each time the manager changes the title.
const SUFFIX = / ⋅ Storybook$|^Storybook$/;
const brandTitle = () => {
  const t = document.title;
  if (SUFFIX.test(t)) document.title = t === 'Storybook' ? 'DXBMARK Icons' : t.replace(SUFFIX, ' ⋅ DXBMARK Icons');
};
const head = document.querySelector('head');
if (head)
  new window.MutationObserver(brandTitle).observe(head, { subtree: true, childList: true, characterData: true });
brandTitle();
