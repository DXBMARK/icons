/* @dxbmark/icons Vue 3 adapter (also used by Nuxt). MIT. Peer: vue >=3.3 (optional). */
import { defineComponent, h } from 'vue';
import { resolve, sanitizeNodes } from '../core/render.js';
export { DXBMARK_NAVY, DXBMARK_ORANGE } from '../core/render.js';
/** <DxIcon :icon="iconHome" variant="duotone" :size="32" title="Home" /> */
export const DxIcon = defineComponent({
  name: 'DxIcon',
  inheritAttrs: false,
  props: {
    icon: { type: Object, required: true },
    size: { type: [Number, String], default: 24 },
    color: { type: String, default: 'currentColor' },
    stroke: { type: [Number, String], default: undefined },
    strokeWidth: { type: [Number, String], default: undefined },
    absoluteStrokeWidth: { type: Boolean, default: false },
    variant: { type: String, default: undefined },
    primaryColor: { type: String, default: undefined },
    secondaryColor: { type: String, default: undefined },
    title: { type: String, default: undefined },
  },
  setup(props, { attrs }) {
    return () => {
      const { class: cls, ...rest } = attrs;
      const r = resolve(
        props.icon,
        { ...props, labelled: Boolean(rest['aria-label'] || rest['aria-labelledby']) },
        sanitizeNodes,
      );
      return h('svg', { ...r.attrs, class: [r.attrs.class, cls], ...rest }, [
        r.title ? h('title', r.title) : null,
        ...r.children.map(([t, a]) => h(t, a)),
      ]);
    };
  },
});
export default DxIcon;
