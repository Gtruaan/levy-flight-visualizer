import { definitions, ids } from "../parameters/definitions";
import { targets } from "../modulation/mappings";
import { curves, rest } from "../modulation/envelopes";
import { rateNames } from "../modulation/clock";
import { waves } from "../modulation/waveforms";
import { durations, type PresetBank } from "./bank";
function check(ok: unknown, path: string) {
  if (!ok) throw Error("Invalid bank field: " + path);
}
const within = (n: number, min: number, max: number) =>
  Number.isFinite(n) && n >= min && n <= max;
export const serialize = (b: PresetBank) => JSON.stringify(b, null, 2) + "\n";
export function parseBank(text: string) {
  const b: PresetBank = JSON.parse(text);
  check(b?.version === 1, "version");
  check(typeof b.name === "string", "name");
  check(within(b.global?.bpm, 30, 300), "global.bpm");
  check(
    durations.includes(b.global?.transitionBeats),
    "global.transitionBeats",
  );
  check(Array.isArray(b.presets) && b.presets.length === 16, "presets");
  for (const [i, slot] of b.presets.entries()) {
    const path = "presets[" + i + "]";
    check(slot?.id === i + 1, path + ".id");
    const c = slot.configuration;
    if (c === null) continue;
    check(typeof c?.name === "string" && c.name.length <= 64, path + ".name");
    for (const k of ids) {
      if (k === "fps") continue;
      const d = definitions[k],
        v = c.parameters?.[k];
      check(
        "min" in d
          ? typeof v === "number" &&
              within(v, d.min, d.max) &&
              (d.step !== 1 || Number.isInteger(v))
          : "options" in d
            ? d.options.includes(String(v)) && typeof v === "string"
            : typeof v === "boolean",
        path + ".parameters." + k,
      );
    }
    check(c.parameters.min <= c.parameters.max, path + ".parameters.min");
    check(
      Object.keys(c.parameters).length === ids.length - 1,
      path + ".parameters",
    );
    check(Array.isArray(c.lfos) && c.lfos.length === 8, path + ".lfos");
    const used = new Set();
    for (const [j, l] of c.lfos.entries()) {
      const q = path + ".lfos[" + j + "].";
      check(l?.id === j + 1, q + "id");
      check(typeof l.enabled === "boolean", q + "enabled");
      check(["Wave", "Peaks"].includes(l.mode), q + "mode");
      check(waves.includes(l.waveform), q + "waveform");
      check(rateNames.includes(l.rate), q + "rate");
      check(within(l.phase, 0, 360), q + "phase");
      for (const k of [
        "minimum",
        "maximum",
        "attack",
        "hold",
        "release",
      ] as const)
        check(within(l[k], 0, 100), q + k);
      check(rest(l) >= -1e-10, q + "attack + hold + release");
      for (const k of ["attackCurve", "releaseCurve"] as const)
        check(curves.includes(l[k]), q + k);
      check(Array.isArray(l.outputs), q + "outputs");
      for (const [n, o] of l.outputs.entries()) {
        const f = q + "outputs[" + n + "].";
        check(
          targets.includes(o?.parameter) && !used.has(o.parameter),
          f + "parameter",
        );
        used.add(o.parameter);
        const d = definitions[o.parameter];
        for (const k of ["from", "to"] as const)
          check(within(o[k], d.min, d.max), f + k);
      }
    }
  }
  check(
    Number.isInteger(b.activePreset) &&
      b.presets[b.activePreset - 1]?.configuration,
    "activePreset",
  );
  return b;
}
