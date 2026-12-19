import { test, expect } from "vitest";
import { Bank, fresh } from "../src/presets/bank";
import { serialize, parseBank } from "../src/presets/serialization";
test("save to, independent edits, snapshots and revert", () => {
  const b = new Bank();
  b.current.parameters.speed = 800;
  b.save(3);
  b.current.parameters.speed = 401;
  expect(b.dirty(1)).toBe(true);
  expect(b.snapshot().presets[0].configuration!.parameters.speed).toBe(200);
  expect(parseBank(serialize(b.working))).toEqual(b.working);
  b.revert();
  expect(b.current.parameters.speed).toBe(800);
  b.clear();
  b.clear();
  b.clear();
  expect(b.current).toBeTruthy();
});
test("invalid files report paths", () => {
  const b = fresh(),
    c = b.presets[0].configuration!;
  c.lfos[0].attack = 99;
  expect(() => parseBank(serialize(b))).toThrow("attack");
  c.lfos[0].attack = 0;
  c.lfos[1].outputs.push(c.lfos[0].outputs[0]);
  expect(() => parseBank(serialize(b))).toThrow("parameter");
  b.global.bpm = 999;
  expect(() => parseBank(serialize(b))).toThrow("global.bpm");
});
