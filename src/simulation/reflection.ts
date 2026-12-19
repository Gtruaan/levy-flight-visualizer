import { L } from "./flightDirection";
export function wallDistance(x: number, d: number) {
  return Math.abs(d) < 1e-14
    ? Infinity
    : Math.max(0, (Math.sign(d) * L - x) / d);
}
