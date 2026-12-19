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
import { builtIn } from "../src/presets/builtIn";
import { defaults } from "../src/parameters/definitions";
test("all presets round trip through validation", () => {
  const store = new Store();
  for (const patch of Object.values(builtIn)) {
    const values = { ...defaults, ...patch };
    store.update(JSON.parse(JSON.stringify(values)));
    expect(store.current).toEqual(values);
  }
});
