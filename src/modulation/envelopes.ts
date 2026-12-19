import { smooth } from "./waveforms";
export const curves = ["Linear", "Exponential", "Smoothstep"] as const;
type Curve = (typeof curves)[number];
export type Envelope = {
  attack: number;
  hold: number;
  release: number;
  attackCurve: Curve;
  releaseCurve: Curve;
};
export const rest = (e: Envelope) => 100 - e.attack - e.hold - e.release;
export function setStage(
  e: Envelope,
  k: "attack" | "hold" | "release",
  value: number,
) {
  e[k] = Math.max(0, Math.min(value, e[k] + rest(e)));
}
function curve(c: Curve, x: number) {
  return c === "Linear"
    ? x
    : c === "Smoothstep"
      ? smooth(x)
      : Math.expm1(5 * x) / Math.expm1(5);
}
export function envelope(e: Envelope, q: number) {
  const x = q * 100;
  if (x < e.attack) return curve(e.attackCurve, x / e.attack);
  const t = x - (e.attack + e.hold);
  if (t < 0) return 1;
  return t < e.release ? curve(e.releaseCurve, 1 - t / e.release) : 0;
}
