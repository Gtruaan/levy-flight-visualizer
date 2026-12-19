import { examples } from "../src/presets/examples";
import { test, expect } from "vitest";
import { Store } from "../src/parameters/store";
test("normalized values, bounds and atomic validation", () => {
  const s = new Store();
  s.setNormalized("curl", 0.5);
  expect(s.get("curl")).toBe(0);
  s.setNormalized("half", 1);
  expect(s.get("half")).toBe(30);
  s.set("count", 400);
  expect(s.get("count")).toBe(100);
  expect(() => s.update({ count: 5, speed: NaN })).toThrow();
  expect(s.get("count")).toBe(100);
  s.set("min", 500);
  expect(s.current.min).toBe(s.current.max);
});
import { defaults } from "../src/parameters/definitions";
test("all presets round trip through validation", () => {
  const store = new Store();
  for (const patch of examples().map((c) => c.parameters)) {
    const values = { ...defaults, ...patch };
    store.update(JSON.parse(JSON.stringify(values)));
    expect(store.current).toEqual(values);
  }
});
test("v1 presets clamp signed fields and width and drop obsolete controls", () => {
  const store = new Store();
  store.update(
    JSON.parse(
      '{"width":12,"centering":-8,"curl":10,"reverse":true,"diffusion":15}',
    ),
  );
  expect(store.current).toMatchObject({ width: 3, centering: -3, curl: 4 });
  expect(store.current).not.toHaveProperty("reverse");
  expect(store.current).not.toHaveProperty("diffusion");
  store.update({ centering: 9, curl: -9 });
  expect(store.current).toMatchObject({ centering: 3, curl: -4 });
});
test("normalized controller inputs bypass the slider detent", () => {
  const store = new Store();
  store.setNormalized("curl", 0.5);
  store.setNormalized("curl", 0.50125);
  expect(store.get("curl")).toBe(0.01);
  store.setNormalized("curl", 0.49875);
  expect(store.get("curl")).toBe(-0.01);
});
