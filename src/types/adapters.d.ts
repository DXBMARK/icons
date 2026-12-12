// Shared prop shape for the Vue, Preact, Svelte, Solid, React Native and Astro adapters.
import type { IconData, Variant } from './data.js';
export interface AdapterIconProps {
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
  class?: string;
  [attr: string]: unknown;
}
export declare const DXBMARK_NAVY = '#0A1F46';
export declare const DXBMARK_ORANGE = '#F97E1B';
