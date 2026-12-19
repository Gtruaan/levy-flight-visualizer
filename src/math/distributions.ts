export const tau = 2 * Math.PI;
export function powerCDF(min: number, max: number, mu: number) {
  const cdf = new Float64Array(max - min + 1);
  let total = 0;
  for (let i = 0; i < cdf.length; i++) cdf[i] = total += (min + i) ** -mu;
  return cdf.map((v) => v / total);
}
export function inverse(cdf: Float64Array, u: number) {
  let lo = 0,
    hi = cdf.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (u < cdf[mid]) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}
// Best–Fisher rejection sampling with rationalized b for small concentrations.
export function vonMises(mean: number, k: number, random = Math.random) {
  if (k < 1e-8) return random() * tau;
  const a = 1 + Math.hypot(1, 2 * k),
    b = (2 * k) / (a + Math.sqrt(2 * a)),
    r = (1 + b * b) / (2 * b);
  while (true) {
    const z = Math.cos(Math.PI * random()),
      f = (1 + r * z) / (r + z),
      c = k * (r - f),
      u = random();
    if (u < c * (2 - c) || Math.log(c / u) + 1 >= c)
      return (
        (tau +
          mean +
          (random() < 0.5 ? -1 : 1) * Math.acos(Math.max(-1, Math.min(1, f)))) %
        tau
      );
  }
}
