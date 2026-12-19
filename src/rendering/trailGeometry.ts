import type { Parameters } from "../parameters/definitions";
import type { Simulation } from "../simulation/simulation";
import type { Trails } from "./trailHistory";
// Stream newest segments first. Each instance holds two (x,y,age) endpoints.
export class Geometry {
  data = new Float32Array(6 * 4096);
  size = 0;
  private add(
    x: number,
    y: number,
    t: number,
    u: number,
    v: number,
    s: number,
  ) {
    if (this.size === this.data.length) {
      const a = new Float32Array(this.size * 2);
      a.set(this.data);
      this.data = a;
    }
    const a = this.data;
    a[this.size++] = x;
    a[this.size++] = y;
    a[this.size++] = t;
    a[this.size++] = u;
    a[this.size++] = v;
    a[this.size++] = s;
  }
  build(sim: Simulation, trails: Trails, p: Parameters) {
    this.size = 0;
    for (const a of sim.particles) {
      const h = trails.paths.get(a.id)!;
      let x = a.x,
        y = a.y,
        age = 0;
      for (let i = h.size - 1; i >= 0 && age < 8 * p.half; i--) {
        const j = (h.start + i * 3) % h.data.length;
        const u = h.data[j],
          v = h.data[j + 1],
          s = sim.time - h.data[j + 2];
        const dx = u - x,
          dy = v - y,
          dt = s - age;
        if (dx || dy) {
          const n = Math.min(
            512,
            Math.ceil(
              Math.max(
                1,
                dt / Math.max(0.05, p.colorTime * 0.25),
                p.rotate ? dt * Math.abs(p.rotation) * 16 : 0,
                p.warping ? Math.hypot(dx, dy) / 12 : 0,
                p.zooming ? dt * Math.abs(p.zoom) * 16 : 0,
              ),
            ),
          );
          for (let k = 0; k < n; k++) {
            const f = k / n,
              g = (k + 1) / n;
            this.add(
              x + dx * f,
              y + dy * f,
              age + dt * f,
              x + dx * g,
              y + dy * g,
              age + dt * g,
            );
          }
        }
        x = u;
        y = v;
        age = s;
      }
    }
    return this.data.subarray(0, this.size);
  }
}
