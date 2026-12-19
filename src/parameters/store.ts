import {
  defaults,
  definitions,
  ids,
  type Parameters,
  type Id,
} from "./definitions";
import { validate } from "./validation";
export class Store {
  readonly current = { ...defaults };
  private listeners = new Set<() => void>();
  subscribe(fn: () => void) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
  get<K extends Id>(k: K) {
    return this.current[k];
  }
  set<K extends Id>(k: K, v: Parameters[K]) {
    this.update({ [k]: v });
  }
  setNormalized(k: Id, v: number) {
    const d = definitions[k];
    if (!("min" in d)) throw Error("Expected numeric input");
    v = Math.min(1, Math.max(0, v));
    this.set(
      k,
      d.log ? d.min * (d.max / d.min) ** v : d.min + (d.max - d.min) * v,
    );
  }
  update(patch: Partial<Parameters>) {
    const next = { ...this.current };
    for (const k of ids)
      if (k in patch) Object.assign(next, { [k]: validate(k, patch[k]) });
    if (next.min > next.max) {
      if ("min" in patch && "max" in patch)
        throw Error("Minimum exceeds maximum");
      if ("min" in patch) next.min = next.max;
      else next.max = next.min;
    }
    Object.assign(this.current, next);
    this.listeners.forEach((fn) => fn());
  }
}
