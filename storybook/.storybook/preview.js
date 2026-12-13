import { dxTheme } from './dxTheme.js';

export default {
  parameters: {
    layout: 'padded',
    backgrounds: {
      options: { light: { name: 'Light', value: '#FFFFFF' }, navy: { name: 'DXBMARK Navy', value: '#0A1F46' } },
    },
    controls: { expanded: true },
    // Docs pages in the DXBMARK theme. Story canvases keep their own white or navy backgrounds.
    docs: { theme: dxTheme() },
  },
  tags: ['autodocs'],
};
