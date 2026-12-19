import { test, expect } from "vitest";
import { Bank } from "../src/presets/bank";
import { PerformanceState } from "../src/presets/transitions";
import { lookup } from "../src/rendering/palette";
test("blend moving endpoints, incoming editor, sync and interruption", () => {
  const s = new PerformanceState(new Bank());
  s.trigger(2);
  expect(s.active.name).toBe("Pulse");
  expect(s.effective.curl).toBe(-3);
  s.active.parameters.curl = 0;
  for (let i = 0; i < 4; i++) s.tick(0.25);
  expect(s.effective.count).toBe(15);
  expect(s.effective.curl).toBeCloseTo(-1.5 * Math.cos(Math.PI / 4));
  expect(s.palette[0]).toBeCloseTo(
    (lookup("Plasma")[0] + lookup("Ice")[0]) / 2,
  );
  const p = s.palette.slice(),
    curl = s.effective.curl;
  s.trigger(1);
  expect(s.effective.curl).toBe(curl);
  expect(s.palette).toEqual(p);
  s.bank.working.global.bpm = 240;
  s.tick(0.25);
  s.clock.sync();
  for (let i = 0; i < 3; i++) s.tick(0.25);
  expect(s.fading).toBe(false);
});
test("instant, empty slots and integer limits", () => {
  const s = new PerformanceState(new Bank());
  s.trigger(3);
  expect(s.bank.active).toBe(1);
  s.bank.working.global.transitionBeats = 0;
  s.trigger(2);
  expect(s.effective.count).toBe(20);
  s.active.lfos[0].outputs.push({ parameter: "min", from: 900, to: 900 });
  s.tick(0);
  expect(s.effective.min).toBe(s.effective.max);
});
