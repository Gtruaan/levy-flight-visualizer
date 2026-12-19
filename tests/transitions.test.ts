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
test("all four endpoint combinations share beat phase and continuous precision", () => {
  for (const a of [true, false])
    for (const b of [true, false]) {
      const state = new PerformanceState(new Bank());
      const from = state.active,
        to = state.bank.working.presets[1].configuration!;
      for (const [c, enabled] of [
        [from, a],
        [to, b],
      ] as const) {
        c.lfos[0].enabled = enabled;
        c.lfos[0].outputs = [{ parameter: "curl", from: -1, to: 1 }];
        c.lfos[0].rate = "1/4";
        c.lfos[0].mode = "Wave";
      }
      from.parameters.curl = 2;
      to.parameters.curl = -2;
      state.tick(0);
      state.trigger(2);
      for (let i = 0; i < 4; i++) state.tick(0.25);
      expect(state.effective.curl).toBeCloseTo(
        ((a ? 1 : 2) + (b ? 1 : -2)) / 2,
      );
      state.bank.working.global.transitionBeats = 0;
      state.tick(0);
      expect(state.fading).toBe(true);
    }
});
