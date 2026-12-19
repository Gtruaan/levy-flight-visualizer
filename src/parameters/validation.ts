import { definitions as defs, type Id } from "./definitions";
export function validate(k: Id, v: unknown) {
  const d = defs[k];
  if ("min" in d && typeof v === "number" && Number.isFinite(v))
    return Math.min(
      d.max,
      Math.max(d.min, +(Math.round(v / d.step) * d.step).toFixed(5)),
    );
  if ("options" in d && typeof v === "string" && d.options.includes(v))
    return v;
  if (typeof d.value === "boolean" && typeof v === "boolean") return v;
  throw Error("Invalid " + d.label);
}
