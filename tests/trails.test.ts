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
