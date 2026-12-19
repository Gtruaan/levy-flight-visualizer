import { test, expect } from "vitest";
import { evaluate, assign } from "../src/parameters/effectiveValues";
import { Bank } from "../src/presets/bank";
test("exclusive ownership, independent manual state and bypass", () => {
  const c = new Bank().current;
  expect(evaluate(c, 1, 0).values.curl).toBe(-3);
  expect(evaluate(c, 1, 0).values.centering).toBe(2.2);
  assign(c.lfos, c.lfos[1], { parameter: "curl", from: 0.001, to: 0.001 });
  expect(c.lfos[0].outputs.length).toBe(1);
  expect(evaluate(c, 1, 0).values.curl).toBe(0.001);
  c.lfos[1].enabled = false;
  expect(evaluate(c, 1, 0).values.curl).toBe(c.parameters.curl);
});
