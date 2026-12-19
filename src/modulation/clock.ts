export class Clock {
  beat = 0;
  elapsed = 0;
  advance(seconds: number, bpm: number) {
    if (seconds < 0 || seconds >= 0.5) return;
    const delta = (seconds * bpm) / 60;
    this.beat += delta;
    this.elapsed += delta;
  }
  sync() {
    this.beat = 0;
  }
}
export const rates = {
  "1/32": 1 / 32,
  "1/16": 1 / 16,
  "1/8": 1 / 8,
  "1/6": 1 / 6,
  "1/4": 0.25,
  "1/3": 1 / 3,
  "1/2": 0.5,
  "2/3": 2 / 3,
  "1": 1,
  "3/2": 1.5,
  "2": 2,
  "3": 3,
  "4": 4,
  "6": 6,
  "8": 8,
  "16": 16,
};
export const rateNames = Object.keys(rates).sort(
  (a, b) => rates[a as keyof typeof rates] - rates[b as keyof typeof rates],
);
