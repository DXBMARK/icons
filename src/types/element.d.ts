import type { IconData } from "./data.js";
export { DXBMARK_NAVY, DXBMARK_ORANGE, toSvg } from "./svg-string.js";
export declare function registerIcons(icons: Record<string, IconData>): void;
export declare function getRegisteredIcon(id: string): IconData | undefined;
export declare class DxIconElement extends HTMLElement {
  render(): void;
}
export declare function defineDxIcon(tag?: string): void;
