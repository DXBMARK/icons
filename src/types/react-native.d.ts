import type { ForwardRefExoticComponent } from "react";
import type { IconData, Variant } from "./data.js";
export { DXBMARK_NAVY, DXBMARK_ORANGE } from "./adapters.js";
/** EXPERIMENTAL: not device-tested. */
export declare const DxIcon: ForwardRefExoticComponent<{
  icon: IconData;
  size?: number | string;
  color?: string;
  stroke?: number | string;
  strokeWidth?: number | string;
  absoluteStrokeWidth?: boolean;
  variant?: Variant;
  primaryColor?: string;
  secondaryColor?: string;
  accessibilityLabel?: string;
  [prop: string]: unknown;
}>;
export default DxIcon;
