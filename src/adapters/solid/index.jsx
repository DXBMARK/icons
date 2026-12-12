/* @dxbmark/icons SolidJS adapter. MIT. Peer: solid-js >=1.8 (optional). <DxIcon icon={iconHome} variant="duotone" /> */
import { splitProps, For, Show } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import { resolve, sanitizeNodes } from '../core/render.js';
export { DXBMARK_NAVY, DXBMARK_ORANGE } from '../core/render.js';
const KEYS = [
  'icon',
  'size',
  'color',
  'stroke',
  'strokeWidth',
  'absoluteStrokeWidth',
  'variant',
  'primaryColor',
  'secondaryColor',
  'title',
  'class',
];
export function DxIcon(props) {
  const [p, rest] = splitProps(props, KEYS);
  const r = () =>
    resolve(
      p.icon,
      { ...p, className: p.class, labelled: Boolean(rest['aria-label'] || rest['aria-labelledby']) },
      sanitizeNodes,
    );
  return (
    <svg {...r().attrs} {...rest}>
      <Show when={r().title}>
        <title>{r().title}</title>
      </Show>
      <For each={r().children}>{([t, a]) => <Dynamic component={t} {...a} />}</For>
    </svg>
  );
}
export default DxIcon;
