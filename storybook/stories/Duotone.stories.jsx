import * as Icons from '@dxbmark/icons';
import meta from '@dxbmark/icons/metadata';
const LABEL = {
  modifier: 'Modifier glyph is the accent (file-plus, bell-x)',
  'off-slash': 'The "off" slash is the accent',
  content: 'Content inside a container is the accent',
  marker: 'Small closed marker is the accent',
  dot: 'Status dot is the accent',
  detail: 'Secondary detail stroke is the accent',
  manual: 'Chosen by hand in review',
  tint: 'Single shape: 16% tint fill',
  mono: 'Single-colour alternative (one of two single-colour classes)',
  'uniform-mono': 'Equal parts: single-colour alternative',
};
export default {
  title: 'Premium Duotone/Colour roles',
  parameters: {
    docs: {
      description: {
        component: `Duotone keeps Tabler geometry and applies colour roles: primary (navy) for structure, secondary (orange) for the part that carries the meaning, and an optional 16% secondary tint. Coverage: ${meta.duotone.eligible} icons, ${meta.duotone.twoColour} two-colour, ${meta.duotone.tintOnly} tint, ${meta.duotone.singleColourAlternative} single-colour alternative, ${meta.duotone.excludedBrand} brand marks excluded.`,
      },
    },
  },
};
const row = (cls) => () => (
  <div>
    <p style={{ font: '14px Inter,sans-serif' }}>
      {LABEL[cls]} ({meta.icons.filter((i) => i.duotone && i.duotone.class === cls).length} icons)
    </p>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
      {meta.icons
        .filter((i) => i.duotone && i.duotone.class === cls)
        .slice(0, 40)
        .map((i) => {
          const C = Icons[i.component];
          return <C key={i.name} size={36} variant="duotone" color="#0A1F46" title={i.name} />;
        })}
    </div>
  </div>
);
export const Modifier = { render: row('modifier') };
export const OffSlash = { render: row('off-slash') };
export const Content = { render: row('content') };
export const Marker = { render: row('marker') };
export const Dot = { render: row('dot') };
export const Detail = { render: row('detail') };
export const Manual = { render: row('manual') };
export const Tint = { render: row('tint') };
export const SingleColour = { render: row('mono') };
export const Sizes = {
  name: 'Sizes 16 to 192',
  render: () => (
    <div style={{ display: 'flex', gap: 20, alignItems: 'end', flexWrap: 'wrap' }}>
      {[16, 20, 24, 32, 48, 64, 96, 192].map((s) => (
        <Icons.IconDxContainers key={s} size={s} variant="duotone" color="#0A1F46" />
      ))}
    </div>
  ),
};
