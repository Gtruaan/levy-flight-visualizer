# Project map

Start at `src/main.ts`. It connects the clock, controls, simulation and renderer. Paths below are relative to `src/` unless indicated.

| Change | Location |
|---|---|
| Desktop frame and isolated window commands | Root `desktop/main.cjs` and `desktop/preload.cjs` |
| Layout and controls | `index.html`, `styles/`, `ui/controls.ts` |
| Ranges, labels and types | `parameters/definitions.ts` |
| Bounds and normalized input | `parameters/validation.ts`, `parameters/store.ts` |
| Saved settings and built-in looks | `presets/storage.ts`, `presets/builtIn.ts` |
| Vector math, CDF and random draws | `math/vectors.ts`, `math/distributions.ts` |
| Direction model and domain | `simulation/flightDirection.ts` |
| Step sampler | `simulation/flightLength.ts` |
| State, walls and event loop | `simulation/particle.ts`, `simulation/reflection.ts`, `simulation/simulation.ts` |
| History retention and subdivision | `rendering/trailHistory.ts`, `rendering/trailGeometry.ts` |
| Palettes | `rendering/colormaps.ts`, `rendering/maps.json` |
| Draw order, bloom passes and GPU resources | `rendering/renderer.ts`, `rendering/webgl.ts` |
| Geometry transforms | `rendering/shaders/trail.vert` |
| Fading, diffusion and color | `rendering/shaders/trail.frag` and `trail.vert` |
| Light and exposure | `rendering/shaders/blur.frag`, `composite.frag` |
| Verification | Root `tests/` |

To change the math, edit the pure direction or length module and run `npm test`. To change a look, edit a built-in preset and run `npm run dev`. The desktop wrapper only handles native window actions.
