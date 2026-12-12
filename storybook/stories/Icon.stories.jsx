import {
  IconFilePlus,
  IconHome,
  IconServerCog,
  IconBrandGithub,
  IconHomeFilled,
  IconDxManagedHosting,
} from '@dxbmark/icons';
const variants = { control: 'inline-radio', options: ['outline', 'duotone', 'filled'] };
export default {
  title: 'Components/Icon props',
  component: IconFilePlus,
  args: {
    size: 48,
    color: '#0A1F46',
    strokeWidth: 2,
    absoluteStrokeWidth: false,
    variant: 'duotone',
    primaryColor: '#0A1F46',
    secondaryColor: '#F97E1B',
    title: 'Add file',
  },
  argTypes: {
    variant: variants,
    color: { control: 'color' },
    primaryColor: { control: 'color' },
    secondaryColor: { control: 'color' },
    size: { control: { type: 'range', min: 16, max: 192, step: 4 } },
    strokeWidth: { control: { type: 'range', min: 1, max: 3, step: 0.25 } },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Every React component takes the same props. `variant` accepts only what the icon supports; anything else renders the default variant and warns once in development.',
      },
    },
  },
};
export const TablerIconDuotone = {};
export const TablerIconOutline = { args: { variant: 'outline' } };
export const Monochrome = { args: { variant: 'duotone', primaryColor: '#111111', secondaryColor: '#111111' } };
export const OnNavy = {
  args: { color: '#FFFFFF', primaryColor: '#FFFFFF' },
  globals: { backgrounds: { value: 'navy' } },
};
export const DxbmarkCore = { render: (a) => <IconDxManagedHosting {...a} title="Managed Hosting" /> };
export const Filled = { render: (a) => <IconHomeFilled size={a.size} color={a.color} title="Home" /> };
export const BrandMarkStaysAsDrawn = {
  render: (a) => <IconBrandGithub {...a} title="GitHub" />,
  parameters: {
    docs: {
      description: {
        story: 'Brand icons support outline only. Asking for duotone renders the outline and warns in development.',
      },
    },
  },
};
export const AbsoluteStroke = {
  render: (a) => (
    <div style={{ display: 'flex', gap: 24, alignItems: 'end' }}>
      {[16, 24, 48, 96].map((s) => (
        <IconServerCog key={s} {...a} size={s} absoluteStrokeWidth />
      ))}
    </div>
  ),
};
export const Home = { render: (a) => <IconHome {...a} /> };
