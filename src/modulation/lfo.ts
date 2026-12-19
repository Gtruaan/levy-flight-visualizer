import { rates } from "./clock";
import { wave, waves } from "./waveforms";
import { envelope, type Envelope } from "./envelopes";
import type { Output } from "./mappings";
export interface Lfo extends Envelope {
  id: number;
  enabled: boolean;
  mode: "Wave" | "Peaks";
  minimum: number;
  maximum: number;
  phase: number;
  rate: keyof typeof rates;
  waveform: (typeof waves)[number];
  outputs: Output[];
}
export function oscillators(): Lfo[] {
  return Array.from({ length: 8 }, (_, i) => ({
    id: i + 1,
    enabled: false,
    mode: "Wave",
    minimum: 0,
    maximum: 100,
    phase: 0,
    rate: "1",
    waveform: "Sine",
    attack: 5,
    hold: 15,
    release: 45,
    attackCurve: "Linear",
    releaseCurve: "Exponential",
    outputs: [],
  }));
}
export function sample(l: Lfo, beat: number, slot: number) {
  const t = beat * rates[l.rate] + l.phase / 360,
    cycle = Math.floor(t),
    q = t - cycle;
  const out =
    l.mode === "Peaks"
      ? envelope(l, q)
      : wave(l.waveform, q, slot * 8 + l.id, cycle);
  return (l.minimum + (l.maximum - l.minimum) * out) / 100;
}
