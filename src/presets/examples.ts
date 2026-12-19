import { defaults } from "../parameters/definitions";
import { oscillators } from "../modulation/lfo";
import type { Configuration } from "../parameters/effectiveValues";
export function examples(): Configuration[] {
  const { fps, ...parameters } = defaults;
  const a = oscillators(),
    b = oscillators();
  Object.assign(a[0], {
    enabled: true,
    rate: "1/16",
    outputs: [
      { parameter: "curl", from: -3, to: 3 },
      { parameter: "centering", from: 2.2, to: 0.8 },
    ],
  });
  Object.assign(a[1], {
    enabled: true,
    rate: "1/8",
    phase: 90,
    outputs: [{ parameter: "rotation", from: -0.16, to: 0.16 }],
  });
  Object.assign(b[0], {
    enabled: true,
    mode: "Peaks",
    outputs: [
      { parameter: "exposure", from: 0.55, to: 3 },
      { parameter: "strength", from: 0.25, to: 2.5 },
      { parameter: "speed", from: 100, to: 470 },
    ],
  });
  Object.assign(b[1], {
    enabled: true,
    rate: "1/8",
    outputs: [{ parameter: "momentum", from: 1, to: 6 }],
  });
  return [
    {
      name: "Vortex",
      parameters: { ...parameters, rotate: true, half: 7 },
      lfos: a,
    },
    {
      name: "Pulse",
      parameters: {
        ...parameters,
        palette: "Ice",
        count: 20,
        threshold: 0.25,
        width: 2,
      },
      lfos: b,
    },
  ];
}
