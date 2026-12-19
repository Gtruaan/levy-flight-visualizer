# Project map

Start at `src/main.ts`. It connects the clock, controls, simulation and renderer. Paths below are relative to `src/` unless indicated.

| Change | Location |
|---|---|
| Desktop frame and isolated window commands | Root `desktop/main.cjs` and `desktop/preload.cjs` |
| Layout and controls | `index.html`, `styles/`, `ui/controls.ts` |
| Ranges, labels and types | `parameters/definitions.ts` |
| Bounds and normalized input | `parameters/validation.ts`, `parameters/store.ts` |
| Bank snapshots and initial examples | `presets/bank.ts`, `presets/examples.ts` |
| Portable JSON, validation and local persistence | `presets/serialization.ts`, `presets/persistence.ts` |
| Musical clock, shapes and rate choices | `modulation/clock.ts`, `modulation/lfo.ts`, `modulation/waveforms.ts`, `modulation/envelopes.ts` |
| Scaled destinations and ownership | `modulation/mappings.ts`, `parameters/effectiveValues.ts` |
| Crossfading live values and palettes | `presets/transitions.ts`, `rendering/palette.ts` |
| Editing and live performance | `ui/lfoEditor.ts`, `ui/oscilloscopes.ts`, `ui/presetBank.ts`, `ui/fullscreen.ts` |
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

To change the math, edit the pure direction or length module and run `npm test`. To change a look, edit a built-in preset and run `npm run dev`. The desktop wrapper handles native window and bank file dialogs. To see changes to the initial examples after saving a bank, use a fresh development profile.
