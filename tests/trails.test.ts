import { expect, test } from "vitest";
import { Trails } from "../src/rendering/trailHistory";
import { Geometry } from "../src/rendering/trailGeometry";
import { Simulation } from "../src/simulation/simulation";
import { defaults } from "../src/parameters/definitions";
test("bounded history, geometry and clear", () => {
  const t = new Trails(),
    s = new Simulation({ ...defaults, count: 1, min: 1, max: 1 }, t.record);
  s.advance(350);
  const path = t.paths.get(0)!;
  expect(path.size).toBeLessThan(50000);
  expect(new Geometry().build(s, t, defaults).length).toBeGreaterThan(0);
  t.clear(s);
  expect(new Geometry().build(s, t, defaults).length).toBe(0);
});
test("ten minutes of continuous speed changes retain bounded timestamped history", () => {
  const paths = new Trails();
  const sim = new Simulation(
    { ...defaults, count: 2, min: 50, max: 200 },
    paths.record,
  );
  for (let frame = 0; frame < 72000; frame++) {
    paths.mark(sim);
    sim.p.speed = 200 + 150 * Math.sin(frame * 0.08);
    sim.advance(1 / 120);
  }
  for (const h of paths.paths.values()) {
    expect(h.data.byteLength).toBeLessThanOrEqual(65536 * 24);
    expect(h.size).toBeLessThan(32000);
    expect(h.data[h.start + 2]).toBeCloseTo(360, 1);
  }
});
