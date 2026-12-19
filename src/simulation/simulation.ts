import { unit } from "../math/vectors";
import { tau } from "../math/distributions";
import { L, type Dynamics, sampleDirection } from "./flightDirection";
import { lengthSampler } from "./flightLength";
import { wallDistance } from "./reflection";
import type { Particle } from "./particle";
export type Settings = Dynamics & {
  speed: number;
  count: number;
  min: number;
  max: number;
  mu: number;
};
export class Simulation {
  particles: Particle[] = [];
  time = 0;
  private nextId = 0;
  private key = "";
  private length = lengthSampler(1, 1, 0);
  constructor(
    public p: Settings,
    private record: (p: Particle, t: number) => void = () => {},
    private random = Math.random,
  ) {
    this.resize();
  }
  private turn(a: Particle) {
    const { min, max, mu } = this.p;
    const key = [min, max, mu].join("/");
    if (key !== this.key) {
      this.key = key;
      this.length = lengthSampler(min, max, mu);
    }
    a.heading = sampleDirection(a, a.heading, this.p, this.random);
    a.remaining = this.length(this.random);
  }
  resize() {
    while (this.particles.length < this.p.count) {
      const coordinate = () => L * (2 * this.random() - 1);
      const a = {
        id: this.nextId++,
        x: coordinate(),
        y: coordinate(),
        heading: this.random() * tau,
        remaining: 0,
      };
      this.turn(a);
      this.particles.push(a);
      this.record(a, this.time);
    }
    this.particles.length = this.p.count;
  }
  advance(dt: number) {
    const { speed } = this.p;
    for (const a of this.particles) {
      let left = speed * dt;
      while (left > 0) {
        const d = unit(a.heading),
          tx = wallDistance(a.x, d.x),
          ty = wallDistance(a.y, d.y);
        const step = Math.min(tx, ty, left, a.remaining);
        const hitX = tx <= step + 1e-10,
          hitY = ty <= step + 1e-10;
        a.x = hitX ? Math.sign(d.x) * L : a.x + step * d.x;
        a.y = hitY ? Math.sign(d.y) * L : a.y + step * d.y;
        a.remaining -= step;
        left -= step;
        if (hitX || hitY)
          a.heading = Math.atan2(hitY ? -d.y : d.y, hitX ? -d.x : d.x);
        if (hitX || hitY || a.remaining <= 1e-10)
          this.record(a, this.time + dt - left / speed);
        if (a.remaining <= 1e-10) this.turn(a);
      }
    }
    this.time += dt;
  }
}
