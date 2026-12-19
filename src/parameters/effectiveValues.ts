import { sample, type Lfo } from "../modulation/lfo";
import { interpolate, type Target, type Output } from "../modulation/mappings";
import type { Parameters } from "./definitions";
export type Configuration = {
  name: string;
  parameters: Omit<Parameters, "fps">;
  lfos: Lfo[];
};
export function assign(ls: Lfo[], l: Lfo, output: Output) {
  for (const other of ls)
    other.outputs = other.outputs.filter(
      (o) => o.parameter !== output.parameter,
    );
  l.outputs.push(output);
}
export function evaluate(config: Configuration, slot: number, beat: number) {
  const values = { ...config.parameters };
  const owners: Partial<Record<Target, number>> = {};
  for (const l of config.lfos)
    if (l.enabled) {
      const t = sample(l, beat, slot);
      for (const o of l.outputs) {
        values[o.parameter] = interpolate(o.parameter, o.from, o.to, t);
        owners[o.parameter] = l.id;
      }
    }
  return { values, owners };
}
