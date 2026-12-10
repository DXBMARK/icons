export type Variant = "outline" | "duotone" | "filled";
export type IconNode = [tag: string, attrs: Record<string, string>];
/** Framework-independent icon data. `V` lists the variants this icon supports. */
export interface IconData<V extends Variant = Variant> {
  readonly id: string;
  readonly o?: IconNode[];
  readonly fl?: IconNode[];
  /** Duotone colour roles: accent path indices and tint-fill path indices. */
  readonly r?: { readonly a: number[]; readonly f: number[] };
  readonly __variants?: V;
}
