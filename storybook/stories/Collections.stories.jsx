import * as Icons from '@dxbmark/icons';
import meta from '@dxbmark/icons/metadata';
const grid = (items, variant, bg = '#fff', color = '#0A1F46') => (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill,minmax(110px,1fr))',
      gap: 8,
      background: bg,
      padding: 12,
    }}
  >
    {items.map((c) => {
      const C = Icons[c.component];
      return (
        <figure
          key={c.component}
          style={{
            margin: 0,
            textAlign: 'center',
            font: '12px Inter,sans-serif',
            color: bg === '#fff' ? '#4b5b76' : '#c7d2e6',
          }}
        >
          <C size={32} variant={variant} color={color} />
          <figcaption style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {c.label || c.name}
          </figcaption>
        </figure>
      );
    })}
  </div>
);
export default {
  title: 'Collections',
  parameters: {
    docs: {
      description: {
        component:
          'Approved DXBMARK design directions: A. Technology Outline and B. Premium Duotone, plus upstream Tabler Filled. The full catalogue is in the Icon Explorer.',
      },
    },
  },
};
const cat = (c) => meta.icons.filter((i) => i.category === c);
export const CoreOutline = { name: 'DXBMARK Core: A. Technology Outline', render: () => grid(meta.dxbmark, 'outline') };
export const CoreDuotone = { name: 'DXBMARK Core: B. Premium Duotone', render: () => grid(meta.dxbmark, 'duotone') };
export const CoreDuotoneDark = {
  name: 'DXBMARK Core: B on navy',
  render: () => grid(meta.dxbmark, 'duotone', '#0A1F46', '#FFFFFF'),
};
export const System = { render: () => grid(cat('System').slice(0, 120), 'duotone') };
export const Devices = { render: () => grid(cat('Devices').slice(0, 120), 'duotone') };
export const Database = { render: () => grid(cat('Database'), 'duotone') };
export const Computers = { render: () => grid(cat('Computers'), 'duotone') };
export const Charts = { render: () => grid(cat('Charts'), 'duotone') };
export const Communication = { render: () => grid(cat('Communication').slice(0, 120), 'duotone') };
export const Document = { render: () => grid(cat('Document').slice(0, 120), 'duotone') };
export const Ecommerce = { name: 'E-commerce', render: () => grid(cat('E-commerce').slice(0, 120), 'duotone') };
export const Arrows = { render: () => grid(cat('Arrows').slice(0, 120), 'duotone') };
export const BrandOutlineOnly = {
  name: 'Brand (outline only, not recoloured)',
  render: () => grid(cat('Brand').slice(0, 120), 'outline'),
};
export const Filled = {
  render: () =>
    grid(
      meta.icons
        .filter((i) => i.filled)
        .slice(0, 120)
        .map((i) => ({ ...i, component: i.component + 'Filled' })),
      'filled',
    ),
};
