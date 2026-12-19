export const waves = [
  "Sine",
  "Triangle",
  "Square",
  "Sawtooth up",
  "Sawtooth down",
  "Random hold",
  "Random smooth",
] as const;
export const smooth = (x: number) => x * x * (3 - 2 * x);
const seed = (Math.random() * 2 ** 32) | 0;
// Stateless cycle lookup keeps future previews consistent with playback.
function random(key: number, cycle: number) {
  let x = seed ^ Math.imul(key, 0x9e3779b1) ^ cycle;
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
  return ((x ^ (x >>> 16)) >>> 0) / 2 ** 32;
}
export function wave(
  type: (typeof waves)[number],
  q: number,
  key: number,
  cycle: number,
) {
  switch (type) {
    case "Sine":
      return (1 - Math.cos(2 * Math.PI * q)) / 2;
    case "Triangle":
      return 1 - Math.abs(2 * q - 1);
    case "Square":
      return +(q < 0.5);
    case "Sawtooth up":
      return q;
    case "Sawtooth down":
      return 1 - q;
    case "Random hold":
      return random(key, cycle);
    case "Random smooth":
      return (
        (1 - smooth(q)) * random(key, cycle) +
        smooth(q) * random(key, cycle + 1)
      );
  }
}
