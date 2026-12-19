import type { Point } from "../math/vectors";
export interface Particle extends Point {
  id: number;
  heading: number;
  remaining: number;
}
