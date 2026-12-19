import { expect, test } from "vitest";
import { Simulation } from "../src/simulation/simulation";
function make() {
  let seed = 44;
  return new Simulation(
    {
      speed: 100,
      count: 1,
      min: 1,
      max: 15,
      mu: 2,
      momentum: 2,
      centering: 1,
      curl: 3,
      centerPower: 1,
      curlPower: 0,
    },
    undefined,
    () => (seed = (seed * 16807) % 2147483647) / 2147483647,
  );
}
test("multi-wall path and immediate speed", () => {
  const s = make(),
    a = s.particles[0];
  Object.assign(a, { x: 499, y: 0, heading: 0, remaining: 1200 });
  s.advance(0.02);
  expect(a.x).toBe(499);
  expect(Math.cos(a.heading)).toBe(-1);
  s.p.speed = 1000;
  s.advance(1);
  expect(a.x).toBe(-499);
  expect(a.remaining).toBe(198);
});
test("corner", () => {
  const s = make(),
    a = s.particles[0];
  Object.assign(a, { x: 499, y: 499, heading: Math.PI / 4, remaining: 10 });
  s.advance(0.03);
  expect(a.heading).toBeCloseTo((-3 * Math.PI) / 4);
});
test("frame independent turns", () => {
  const s = make(),
    t = make();
  s.advance(5);
  for (let i = 0; i < 300; i++) t.advance(1 / 60);
  for (const k of ["x", "y", "remaining", "heading"] as const)
    expect(s.particles[0][k]).toBeCloseTo(t.particles[0][k], 7);
});
test("resize and delayed settings", () => {
  const s = make(),
    a = s.particles[0],
    before = { ...a };
  s.p.count = 10;
  s.resize();
  s.p.count = 1;
  s.resize();
  expect(a).toEqual(before);
  s.p.min = s.p.max = 100;
  s.advance((before.remaining + 0.5) / 100);
  expect(a.remaining).toBeCloseTo(99.5);
  expect(s.particles[0]).toBe(a);
});
test("collision does not consume a stochastic turn", () => {
  const s = make(),
    a = s.particles[0];
  Object.assign(a, { x: 499, y: 0, heading: 0, remaining: 5 });
  s.advance(0.01);
  expect(a.x).toBe(500);
  expect(a.remaining).toBe(4);
  expect(Math.cos(a.heading)).toBe(-1);
  s.p.speed = 0;
  s.advance(10);
  expect(a.remaining).toBe(4);
});
