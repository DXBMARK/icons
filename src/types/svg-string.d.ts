import type { IconData, IconNode, Variant } from "./data.js";
export type { IconData, IconNode, Variant } from "./data.js";
export interface RenderOptions {
  size?: number | string;
  color?: string;
  stroke?: number | string;
  strokeWidth?: number | string;
  absoluteStrokeWidth?: boolean;
  variant?: Variant;
  primaryColor?: string;
  secondaryColor?: string;
  title?: string;
  className?: string;
  quiet?: boolean;
  labelled?: boolean;
  attributes?: Record<string, string | number>;
}
export declare const DXBMARK_NAVY = "#0A1F46";
export declare const DXBMARK_ORANGE = "#F97E1B";
export declare const DUOTONE_FILL_OPACITY = "0.16";
export declare function variantsOf(icon: IconData): Variant[];
export declare function defaultVariantOf(icon: IconData): Variant;
export declare function pickVariant(
  icon: IconData,
  requested?: string,
  quiet?: boolean,
): Variant;
export declare function nodesOf(icon: IconData, variant: Variant): IconNode[];
export declare function resolve(
  icon: IconData,
  options?: RenderOptions,
): {
  variant: Variant;
  attrs: Record<string, string | number>;
  children: IconNode[];
  title: string | null;
};
/** Render an icon to an SVG string. */
export declare function toSvg(icon: IconData, options?: RenderOptions): string;
