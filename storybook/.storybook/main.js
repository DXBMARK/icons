/** @type { import('@storybook/react-vite').StorybookConfig } */
// @dxbmark/icons is linked from ../package (built by scripts/build.mjs), so no tarball or lockfile hash is needed.
// React is deduplicated so the linked package uses the same React as Storybook.
export default {
  stories: ['../stories/**/*.stories.jsx'],
  // Docs pages (autodocs and MDX) need the official docs addon. Without it Storybook 11 lists Docs entries
  // but has no docs renderer, and every Docs page stays blank ("r.renderer is not a function").
  addons: ['@storybook/addon-docs'],
  framework: { name: '@storybook/react-vite', options: {} },
  core: { disableTelemetry: true },
  docs: { defaultName: 'Docs' },
  viteFinal: async (config) => ({ ...config, resolve: { ...(config.resolve || {}), dedupe: ['react', 'react-dom'] } }),
};
