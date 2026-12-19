import { type Parameters, defaults } from "../parameters/definitions";
import { builtIn } from "./builtIn";
const key = "levy.presets.v1";
export function presets() {
  const saved = new Map<string, Parameters>(
    JSON.parse(localStorage.getItem(key) ?? "[]"),
  );
  const persist = () => localStorage.setItem(key, JSON.stringify([...saved]));
  return {
    names: () => Object.keys(builtIn).concat([...saved.keys()]),
    editable: (n: string) => saved.has(n),
    load: (n: string) => ({ ...defaults, ...(saved.get(n) ?? builtIn[n]) }),
    save(n: string, p: Parameters) {
      if (!n.trim() || n in builtIn) throw Error("Choose a different name.");
      saved.set(n, { ...p });
      persist();
    },
    remove(n: string) {
      saved.delete(n);
      persist();
    },
  };
}
