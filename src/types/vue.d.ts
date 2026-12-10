import type { DefineComponent } from 'vue';
import type { IconData, Variant } from './data.js';
export declare const DXBMARK_NAVY = '#0A1F46';
export declare const DXBMARK_ORANGE = '#F97E1B';
export declare const DxIcon: DefineComponent<{
  icon: IconData;
  size?: number | string;
  color?: string;
  stroke?: number | string;
  strokeWidth?: number | string;
  absoluteStrokeWidth?: boolean;
  variant?: Variant;
  primaryColor?: string;
  secondaryColor?: string;
  title?: string;
}>;
export default DxIcon;
