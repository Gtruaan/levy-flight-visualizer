import type { Point } from "../math/vectors";
import type { Simulation } from "../simulation/simulation";
// Packed x,y,time triples. Grow to ~1.5 MiB per live particle.
export class History {
  data = new Float64Array(3 * 256);
  start = 0;
  size = 0;
  append(p: Point, t: number) {
    while (
      this.size > 1 &&
      this.data[(this.start + 5) % this.data.length] < t - 240
    )
      this.drop();
    if (this.size * 3 === this.data.length) {
      if (this.size >= 65536) this.drop();
      else {
        const next = new Float64Array(this.data.length * 2);
        next.set(this.data.subarray(this.start));
        next.set(
          this.data.subarray(0, this.start),
          this.data.length - this.start,
        );
        this.start = 0;
        this.data = next;
      }
    }
    const i = (this.start + 3 * this.size++) % this.data.length;
    this.data[i] = p.x;
    this.data[i + 1] = p.y;
    this.data[i + 2] = t;
  }
  private drop() {
    this.start = (this.start + 3) % this.data.length;
    this.size--;
  }
}
export class Trails {
  paths = new Map<number, History>();
  record = (p: Point & { id: number }, t: number) => {
    let path = this.paths.get(p.id);
    if (!path) {
      path = new History();
      this.paths.set(p.id, path);
    }
    path.append(p, t);
  };
  mark(sim: Simulation) {
    for (const a of sim.particles) this.record(a, sim.time);
  }
  clear(sim: Simulation) {
    this.paths.clear();
    this.mark(sim);
  }
  prune(sim: Simulation) {
    const ids = new Set(sim.particles.map((a) => a.id));
    for (const k of this.paths.keys()) if (!ids.has(k)) this.paths.delete(k);
  }
}
