import js from '@eslint/js';
const node = { console: 'readonly', process: 'readonly', URL: 'readonly', Buffer: 'readonly', setTimeout: 'readonly' };
const browser = {
  window: 'readonly',
  document: 'readonly',
  HTMLElement: 'readonly',
  customElements: 'readonly',
  localStorage: 'readonly',
  navigator: 'readonly',
  fetch: 'readonly',
  Blob: 'readonly',
  Image: 'readonly',
  TextDecoder: 'readonly',
  ResizeObserver: 'readonly',
  requestAnimationFrame: 'readonly',
  clearTimeout: 'readonly',
};
export default [
  js.configs.recommended,
  {
    files: ['**/*.{js,mjs,jsx}'],
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: 'module',
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: { ...node, ...browser },
    },
  },
  {
    ignores: [
      'node_modules/',
      'package/',
      'samples-out/',
      'archive/',
      'storybook/node_modules/',
      'storybook-static/',
      'explorer-out/',
      'src/adapters/solid/',
    ],
  },
];
