import { inverse, powerCDF } from "../math/distributions";
export function lengthSampler(min: number, max: number, mu: number) {
  const cdf = powerCDF(min, max, mu);
  return (random = Math.random) => min + inverse(cdf, random());
}
