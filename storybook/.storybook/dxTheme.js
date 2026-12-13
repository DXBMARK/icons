// DXBMARK theme for the Storybook manager and the Docs pages: colours from the website's shared tokens
// (website/shared/tokens.mjs), Inter from the site's own font file, the owner's logo from the site's assets.
// The theme follows the visitor's site theme ('dx-theme' in localStorage, light by default), the same choice as the
// landing page and the Icon Explorer.
import { create } from 'storybook/theming/create';
import { BRAND, FONT, THEMES } from '../../website/shared/tokens.mjs';

export const siteTheme = () => {
  try {
    return window.localStorage.getItem('dx-theme') === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
};

export function dxTheme(mode = siteTheme(), { logoBase = '../assets/' } = {}) {
  const t = THEMES[mode];
  return create({
    base: mode,
    brandTitle: 'DXBMARK Icons',
    brandUrl: '../',
    brandTarget: '_self',
    brandImage: `${logoBase}dxbmark-horizontal-${mode}.webp`,
    // #B85000: the darkest orange of the brand family that keeps white text at 4.5:1 for the selected item.
    colorPrimary: BRAND.navy,
    colorSecondary: '#B85000',
    appBg: t.panel,
    appContentBg: t.paper,
    appPreviewBg: '#FFFFFF',
    appBorderColor: t.line,
    appBorderRadius: 6,
    fontBase: FONT.sans,
    fontCode: FONT.mono,
    textColor: t.ink,
    textInverseColor: t.paper,
    textMutedColor: t.muted,
    barTextColor: t.muted,
    barHoverColor: t.ink,
    barSelectedColor: mode === 'dark' ? t.link : '#B85000',
    barBg: t.surface,
    buttonBg: t.surface,
    buttonBorder: t.line,
    booleanBg: t.panel,
    booleanSelectedBg: t.surface,
    inputBg: t.surface,
    inputBorder: t.line,
    inputTextColor: t.ink,
    inputBorderRadius: 6,
  });
}
