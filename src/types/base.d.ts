import type {
  ForwardRefExoticComponent,
  RefAttributes,
  SVGProps,
  Context,
  ReactNode,
} from "react";
import type { IconData, Variant } from "./data.js";
export type { IconData, Variant } from "./data.js";
export interface IconProps extends Partial<
  Omit<SVGProps<SVGSVGElement>, "stroke" | "ref">
> {
  size?: number | string;
  color?: string;
  stroke?: number | string;
  strokeWidth?: number | string;
  absoluteStrokeWidth?: boolean;
  title?: string;
}
export interface DxIconProps<V extends Variant = Variant> extends IconProps {
  /** Supported variants are listed per component. Unsupported values render the default variant and warn in development. */
  variant?: V;
  /** Structure colour for duotone. Defaults to `color`. */
  primaryColor?: string;
  /** Accent and tint colour for duotone. Defaults to DXBMARK Orange #F97E1B. */
  secondaryColor?: string;
}
export type DxIcon<V extends Variant = Variant> = ForwardRefExoticComponent<
  DxIconProps<V> & RefAttributes<SVGSVGElement>
> & { variants: V[]; iconData: IconData<V> };
/** Kept for compatibility with 0.1.0-dev.0 type names. */
export type Icon = DxIcon<Variant>;
export interface IconDefaults {
  variant?: Variant;
  size?: number | string;
  color?: string;
  strokeWidth?: number | string;
  absoluteStrokeWidth?: boolean;
  primaryColor?: string;
  secondaryColor?: string;
}
export declare const IconContext: Context<IconDefaults | null>;
export declare function IconProvider(props: {
  value: IconDefaults;
  children?: ReactNode;
}): ReactNode;
export declare function createIcon<V extends Variant>(
  icon: IconData<V>,
  displayName: string,
): DxIcon<V>;
export declare const DxIcon: ForwardRefExoticComponent<
  DxIconProps & { icon: IconData } & RefAttributes<SVGSVGElement>
>;
export declare const DXBMARK_NAVY = "#0A1F46";
export declare const DXBMARK_ORANGE = "#F97E1B";
