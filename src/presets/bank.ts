import type { Configuration } from "../parameters/effectiveValues";
import { examples } from "./examples";
export const durations = [0, 0.25, 0.5, 1, 2, 4, 8, 16, 32];
export interface PresetBank {
  version: 1;
  name: string;
  activePreset: number;
  global: { bpm: number; transitionBeats: number };
  presets: { id: number; configuration: Configuration | null }[];
}
export function fresh(): PresetBank {
  const demo = examples();
  return {
    version: 1,
    name: "Bank",
    activePreset: 1,
    global: { bpm: 120, transitionBeats: 4 },
    presets: Array.from({ length: 16 }, (_, i) => ({
      id: i + 1,
      configuration: demo[i] ?? null,
    })),
  };
}
export class Bank {
  working: PresetBank;
  constructor(private saved = fresh()) {
    this.working = structuredClone(saved);
  }
  get active() {
    return this.working.activePreset;
  }
  get current() {
    return this.working.presets[this.active - 1].configuration!;
  }
  dirty(id: number) {
    return (
      JSON.stringify(this.working.presets[id - 1]) !==
      JSON.stringify(this.saved.presets[id - 1])
    );
  }
  snapshot() {
    return {
      ...this.saved,
      global: this.working.global,
      activePreset: this.active,
    };
  }
  save(id = this.active) {
    const slot = { id, configuration: structuredClone(this.current) };
    this.saved.presets[id - 1] = slot;
    this.working.presets[id - 1] = structuredClone(slot);
    this.working.activePreset = id;
  }
  revert() {
    this.working.presets[this.active - 1] = structuredClone(
      this.saved.presets[this.active - 1],
    );
  }
  clear() {
    const next = this.working.presets.find(
      (s) => s.id !== this.active && s.configuration,
    );
    if (!next) return;
    this.saved.presets[this.active - 1].configuration = null;
    this.working.presets[this.active - 1].configuration = null;
    this.working.activePreset = next.id;
  }
}
