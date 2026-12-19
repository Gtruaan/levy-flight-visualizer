import { test, expect } from "vitest";
import { Clock } from "../src/modulation/clock";
import { sample, oscillators } from "../src/modulation/lfo";
import { setStage, envelope } from "../src/modulation/envelopes";
import { interpolate } from "../src/modulation/mappings";
test("tempo, sync, suspension", () => {
  const c = new Clock();
  c.advance(0.25, 120);
  c.advance(0.25, 60);
  c.advance(2, 100);
  expect(c.beat).toBe(0.75);
  c.sync();
  expect(c.elapsed).toBe(0.75);
  expect(c.beat).toBe(0);
});
test("phase and inversion", () => {
  const l = oscillators()[0];
  l.rate = "1/2";
  l.phase = 180;
  expect(sample(l, 0, 1)).toBe(1);
  l.minimum = 100;
  l.maximum = 0;
  expect(sample(l, 1, 1)).toBe(1);
  l.waveform = "Random hold";
  expect(sample(l, 0.1, 1)).toBe(sample(l, 0.9, 1));
  l.waveform = "Square";
  expect(sample(l, 0, 1)).toBe(1);
});
test("stage bounds and zero stages", () => {
  const l = oscillators()[0];
  setStage(l, "attack", 90);
  expect(l.attack).toBe(40);
  expect(envelope(l, 0.4)).toBe(1);
  l.attack = l.hold = l.release = 0;
  expect(envelope(l, 0)).toBe(0);
  expect(interpolate("exposure", 10, 0.1, 0.5)).toBeCloseTo(1);
});
