import {
  definitions,
  ids,
  type Id,
  type Parameters,
} from "../parameters/definitions";
export type Numeric = {
  [K in Id]: Parameters[K] extends number ? K : never;
}[Id];
export type Target = Exclude<Numeric, "count">;
export type Output = { parameter: Target; from: number; to: number };
export const numeric = ids.filter((k): k is Numeric => "min" in definitions[k]);
export const targets = numeric.filter((k): k is Target => k !== "count");
export function interpolate(k: Numeric, a: number, b: number, t: number) {
  if (a === b || t <= 0) return a;
  if (t >= 1) return b;
  return definitions[k].log ? a * (b / a) ** t : a + (b - a) * t;
}
