/* @dxbmark/icons Web Component adapter: <dx-icon>. MIT. No dependencies.
 * Works in plain HTML, Angular (CUSTOM_ELEMENTS_SCHEMA), Astro, Vue, Svelte and server-rendered PHP/WordPress pages with a script tag.
 * Only icons you register are bundled:  registerIcons({ iconHome, iconDxSoftwareDevelopment }); defineDxIcon();  then  <dx-icon name="home"></dx-icon> */
import { toSvg } from "../core/render.js";
export { DXBMARK_NAVY, DXBMARK_ORANGE, toSvg } from "../core/render.js";
const registry = new Map();
export function registerIcons(icons) {
  for (const icon of Object.values(icons)) registry.set(icon.id, icon);
}
export function getRegisteredIcon(id) {
  return registry.get(id);
}
const ATTRS = [
  "name",
  "size",
  "color",
  "variant",
  "stroke-width",
  "primary-color",
  "secondary-color",
  "label",
];
const Base = typeof HTMLElement === "undefined" ? class {} : HTMLElement;
export class DxIconElement extends Base {
  static get observedAttributes() {
    return ATTRS;
  }
  connectedCallback() {
    this.render();
  }
  attributeChangedCallback() {
    if (this.isConnected) this.render();
  }
  render() {
    const icon = registry.get(this.getAttribute("name"));
    if (!icon) {
      this.innerHTML = "";
      return;
    }
    const g = (k) => this.getAttribute(k) || undefined;
    this.style.display = this.style.display || "inline-flex";
    this.innerHTML = toSvg(icon, {
      size: g("size"),
      color: g("color"),
      variant: g("variant"),
      strokeWidth: g("stroke-width"),
      primaryColor: g("primary-color"),
      secondaryColor: g("secondary-color"),
      title: g("label"),
    });
  }
}
export function defineDxIcon(tag = "dx-icon") {
  if (typeof customElements !== "undefined" && !customElements.get(tag))
    customElements.define(tag, DxIconElement);
}
