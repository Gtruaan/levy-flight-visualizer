import { type Point, unit, magnitude, perpendicular } from "../math/vectors";
import { vonMises } from "../math/distributions";
export const L = 500;
export type Dynamics = {
  momentum: number;
  centering: number;
  curl: number;
  centerPower: number;
  curlPower: number;
};
export function direction(position: Point, heading: number, p: Dynamics) {
  const r = magnitude(position),
    m = unit(heading),
    q = perpendicular(position);
  const c = r ? (-p.centering * (r / L) ** p.centerPower) / r : 0;
  const w = r ? (p.curl * (r / L) ** p.curlPower) / r : 0;
  const x = p.momentum * m.x + c * position.x + w * q.x;
  const y = p.momentum * m.y + c * position.y + w * q.y;
  return { mean: Math.atan2(y, x), k: Math.hypot(x, y) };
}
export function sampleDirection(
  position: Point,
  heading: number,
  p: Dynamics,
  random = Math.random,
) {
  const { mean, k } = direction(position, heading, p);
  return vonMises(mean, k, random);
}
