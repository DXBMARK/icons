import * as Icons from '@dxbmark/icons';

// A labelled grid of icons for the Docs pages: each figure names its icon, the drawings themselves are decorative.
export function IconGrid({ items, variant = 'outline', dark = false }) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill,minmax(112px,1fr))',
        gap: 8,
        padding: 12,
        borderRadius: 6,
        background: dark ? '#0A1F46' : '#FFFFFF',
        border: '1px solid #D6DCE4',
      }}
    >
      {items.map(({ component, label }) => {
        const C = Icons[component];
        return (
          <figure key={component} style={{ margin: 0, textAlign: 'center', font: '12px Inter, sans-serif' }}>
            <C size={32} variant={variant} color={dark ? '#FFFFFF' : '#0A1F46'} />
            <figcaption
              style={{
                color: dark ? '#C7D2E6' : '#4B5B76',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {label}
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}
