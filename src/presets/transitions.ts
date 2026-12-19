import { Clock } from "../modulation/clock";
import { numeric, interpolate, type Target } from "../modulation/mappings";
import { smooth } from "../modulation/waveforms";
import { evaluate } from "../parameters/effectiveValues";
import { defaults } from "../parameters/definitions";
import { lookup, mixPalette } from "../rendering/palette";
import { Bank } from "./bank";
export class PerformanceState {
  clock = new Clock();
  effective = { ...defaults };
  palette = lookup(defaults.palette);
  owners: Partial<Record<Target, number>> = {};
  private fade?: {
    start: number;
    duration: number;
    source: (beat: number) => Omit<typeof defaults, "fps">;
    palette: Float32Array;
  };
  constructor(public bank: Bank) {
    this.tick(0);
  }
  get active() {
    return this.bank.current;
  }
  get fading() {
    return !!this.fade;
  }
  cut() {
    this.fade = undefined;
    this.tick(0);
  }
  trigger(id: number) {
    const bank = this.bank.working,
      old = bank.activePreset;
    if (!bank.presets[id - 1]?.configuration || id === old) return;
    const config = structuredClone(this.active),
      frozen = { ...this.effective };
    this.fade = bank.global.transitionBeats
      ? {
          start: this.clock.elapsed,
          duration: bank.global.transitionBeats,
          palette: this.palette,
          source: this.fade
            ? () => frozen
            : (beat) => evaluate(config, old, beat).values,
        }
      : undefined;
    bank.activePreset = id;
    this.tick(0);
  }
  tick(dt: number) {
    this.clock.advance(dt, this.bank.working.global.bpm);
    const { values, owners } = evaluate(
      this.active,
      this.bank.active,
      this.clock.beat,
    );
    this.owners = owners;
    this.palette = lookup(values.palette);
    if (this.fade) {
      const { source, start, duration, palette } = this.fade;
      const u = (this.clock.elapsed - start) / duration;
      if (u >= 1 - 1e-10) this.fade = undefined;
      else {
        const t = smooth(u),
          a = source(this.clock.beat);
        for (const k of numeric) values[k] = interpolate(k, a[k], values[k], t);
        this.palette = mixPalette(palette, this.palette, t);
      }
    }
    values.count = Math.round(values.count);
    values.max = Math.round(values.max);
    values.min = Math.min(values.max, Math.round(values.min));
    Object.assign(this.effective, values);
  }
}
