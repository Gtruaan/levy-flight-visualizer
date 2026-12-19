import { test, expect } from "vitest";
import { direction } from "../src/simulation/flightDirection";
import { lengthSampler } from "../src/simulation/flightLength";
import { vonMises } from "../src/math/distributions";
let seed = 12;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
test.each([
  [0, 0],
  [1, 0.44639],
  [4, 0.86352],
  [40, 0.98742],
])("circular moments at k=%d", (k, target) => {
  let x = 0,
    y = 0;
  for (let i = 0; i < 50000; i++) {
    const t = vonMises(-2, k, random) + 2;
    x += Math.cos(t);
    y += Math.sin(t);
  }
  expect(Math.abs(x / 50000 - target)).toBeLessThan(0.015);
  expect(Math.abs(y / 50000)).toBeLessThan(0.015);
});
test("power law", () => {
  const sample = lengthSampler(1, 3, 2),
    counts = [0, 0, 0];
  for (let i = 0; i < 50000; i++) counts[sample(random) - 1]++;
  counts.forEach((n, i) =>
    expect(Math.abs(n / 50000 - [36, 9, 4][i] / 49)).toBeLessThan(0.01),
  );
  expect(lengthSampler(7, 7, 2)()).toBe(7);
});
test("cancellation, origin and radial scaling", () => {
  const p = {
    momentum: 1,
    centering: 2,
    curl: 0,
    centerPower: 1,
    curlPower: 0,
  };
  expect(direction({ x: 250, y: 0 }, 0, p).k).toBe(0);
  expect(direction({ x: 0, y: 0 }, 0, p).k).toBe(1);
  expect(direction({ x: 250, y: 0 }, 0, { ...p, curl: 3 })).toEqual({
    mean: Math.PI / 2,
    k: 3,
  });
});
test("signed curl, pure attraction and reflected momentum", () => {
  const p = {
    momentum: 0,
    centering: 2,
    curl: 0,
    centerPower: 0,
    curlPower: 1,
  };
  const x = { x: 250, y: 0 };
  expect(Math.cos(direction(x, 0, p).mean)).toBeCloseTo(-1);
  expect(direction(x, 0, { ...p, centering: 0, curl: -4 })).toEqual({
    mean: -Math.PI / 2,
    k: 2,
  });
  expect(
    direction(x, -2, { ...p, centering: 0, momentum: 7 }).mean,
  ).toBeCloseTo(-2);
});
