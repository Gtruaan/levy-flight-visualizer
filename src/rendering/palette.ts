import { palettes } from "./colormaps";
const cache = new Map<string, Float32Array>();
export function lookup(name: string) {
  const cached = cache.get(name);
  if (cached) return cached;
  const linear = palettes[name].map((hex) =>
    hex
      .slice(1)
      .match(/../g)!
      .map((h) => {
        const x = parseInt(h, 16) / 255;
        return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
      }),
  );
  const lut = new Float32Array(256 * 3);
  for (let i = 0; i < 256; i++) {
    const x = (i / 255) * (linear.length - 1),
      j = Math.floor(x);
    for (let c = 0; c < 3; c++)
      lut[i * 3 + c] =
        linear[j][c] + (linear[Math.ceil(x)][c] - linear[j][c]) * (x - j);
  }
  cache.set(name, lut);
  return lut;
}
export function mixPalette(a: Float32Array, b: Float32Array, t: number) {
  if (a === b || t === 1) return b;
  return a.map((x, i) => x + (b[i] - x) * t);
}
export const encode = (x: number) =>
  Math.round(
    255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055),
  );
export function colorAt(lut: Float32Array, s: number) {
  const i = Math.round(255 * (0.25 + 0.5 * s)) * 3;
  return "rgb(" + [0, 1, 2].map((c) => encode(lut[i + c])).join(",") + ")";
}
