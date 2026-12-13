/* DXBMARK Icons website design tokens. One source for the landing page, the Icon Explorer and Storybook.
 * Values are the approved INDEX landing page's own (website/style.css before 13 Dec 2026) and the Brand Book 2026
 * colours: DXBMARK Navy #0A1F46 and DXBMARK Orange #F97E1B. explorer/build.mjs writes tokens.css from this file;
 * storybook/.storybook reads it for the manager and docs themes. Text colours meet WCAG 2.2 AA on their surfaces
 * (tests/unit/tokens.test.mjs checks the pairs). */

export const BRAND = { navy: '#0A1F46', orange: '#F97E1B' };

export const FONT = {
  sans: "'Inter', Arial, Helvetica, sans-serif",
  mono: "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace",
};

export const THEMES = {
  light: {
    paper: '#FFFFFF',
    ink: '#0A1F46',
    muted: '#5C6878',
    line: '#D6DCE4',
    panel: '#F4F6F8',
    surface: '#FFFFFF',
    active: '#FFF0E5',
    link: '#9C4000',
    accent: '#F97E1B',
    accentInk: '#0A1F46',
    focus: '#C75A00',
    tip: '#0A1F46',
    tipInk: '#FFFFFF',
    codeBg: '#F6F8FB',
    codeLine: '#E3E8EF',
    codeInk: '#0A1F46',
    codeGutter: '#5C6878',
    tkKw: '#9C3500',
    tkStr: '#0F6B3A',
    tkTag: '#0A3FA8',
    tkAttr: '#7A3592',
    tkFn: '#1556B0',
    tkNum: '#9C3500',
    tkCom: '#5C6878',
    tkPun: '#46536A',
    success: '#0F6B3A',
    danger: '#B3261E',
    markBg: '#FFFFFF',
    markInk: '#0A1F46',
  },
  dark: {
    paper: '#101E34',
    ink: '#EEF2FA',
    muted: '#B6C4D8',
    line: '#364967',
    panel: '#14253E',
    surface: '#172A45',
    active: '#233753',
    link: '#FFB77D',
    accent: '#F97E1B',
    accentInk: '#0A1F46',
    focus: '#FFB77D',
    tip: '#EEF2FA',
    tipInk: '#0A1F46',
    codeBg: '#0B1730',
    codeLine: '#22355A',
    codeInk: '#EEF2FA',
    codeGutter: '#8C9AB2',
    tkKw: '#FFB77D',
    tkStr: '#8FDBAE',
    tkTag: '#9CC7FF',
    tkAttr: '#DDB8F7',
    tkFn: '#8DBBFF',
    tkNum: '#FFC58F',
    tkCom: '#9AA9C0',
    tkPun: '#C2CDDD',
    success: '#8FDBAE',
    danger: '#FFB4AB',
    markBg: '#EEF2FA',
    markInk: '#0A1F46',
  },
};

export const SCALE = {
  radiusSm: '3px',
  radiusMd: '6px',
  radiusLg: '10px',
  shadow: '0 1px 2px rgba(10, 31, 70, 0.06), 0 8px 24px rgba(10, 31, 70, 0.08)',
  shadowDark: '0 1px 2px rgba(0, 0, 0, 0.4), 0 8px 24px rgba(0, 0, 0, 0.35)',
};

const kebab = (k) => k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
const block = (t) =>
  Object.entries(t)
    .map(([k, v]) => `  --${kebab(k)}: ${v};`)
    .join('\n');

/** CSS custom properties: light on :root, dark on html[data-theme='dark']. Light is the default. */
export function tokensCss() {
  return `/* Generated from website/shared/tokens.mjs by explorer/build.mjs. Do not edit. */
:root {
  --brand: ${BRAND.navy};
  --orange: ${BRAND.orange};
  --font: ${FONT.sans};
  --mono: ${FONT.mono};
  --radius-sm: ${SCALE.radiusSm};
  --radius-md: ${SCALE.radiusMd};
  --radius-lg: ${SCALE.radiusLg};
  --shadow: ${SCALE.shadow};
${block(THEMES.light)}
  color-scheme: light;
}
html[data-theme='dark'] {
  --shadow: ${SCALE.shadowDark};
${block(THEMES.dark)}
  color-scheme: dark;
}
`;
}
