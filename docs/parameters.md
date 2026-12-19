# Input fields

Edit `src/parameters/definitions.ts` to change a default, step, range, group, option or tooltip. The keys form the TypeScript union `Id`. Each field's default determines its value type in `Parameters`. Choices are strings checked against their option lists at runtime.

## Adding a control

1. Declare a field with the number, toggle or list helper. Reuse a group or assign its tab in `src/ui/controls.ts`. New groups default to Appearance.
2. Consume the field in the simulation or renderer. Read flight parameters at turns and drawing parameters at render time. No update flags are required.
3. Add a test for its limits and update the reference below. Bank files require all preset fields. Version and migrate the schema when adding fields.

## Validation and integration

Use `store.set('speed', 300)` or `store.update({curl: -3, momentum: 4})`. Numeric values must be finite. The store rounds to the configured step, clamps limits and prevents the minimum crossing the maximum. An invalid pair in one patch rejects the whole change. Invalid choices and non-boolean toggles throw. Read current values with `store.get` or `store.current`. Subscribe for changes with `store.subscribe(fn)` and call its returned function to unsubscribe.

A future controller can call `store.setNormalized('curl', 0.5)` to select zero. The normalized input is clamped to [0,1]. Linear controls use min + fraction × range. Log controls use min × (max/min)^fraction. For a paired MIDI CC use (128 × MSB + LSB)/16383. Keep MIDI parsing outside the store. No MIDI device access is requested in this release.

## Bank version 1

The key `levy.bank.v1` holds saved slots, global settings and the active slot. The legacy `levy.presets.v1` key stays untouched. The frame limit uses `levy.fps`. Desktop and Vite use separate storage origins. The bank contains a name, version, global settings, activePreset and an ordered presets array. Each slot has a unique 1-based id and either null configuration or a name, parameters and eight ordered lfos. Bank import rejects duplicate destinations even on disabled channels.

| Field | Values |
|---|---|
| bpm | 30–300, default 120 |
| transitionBeats | 0 (instant), 0.25, 0.5, 1, 2, 4, 8, 16, 32. Default 4 |
| id | Preset 1–16, LFO 1–8 |
| enabled | Boolean |
| mode | Wave or Peaks |
| minimum, maximum | Independent percentages 0–100 |
| phase | Degrees 0–360 |
| rate | Musical fraction or multiplier as a string from 1/32 through 16, see modulation/clock.ts |
| waveform | Sine, Triangle, Square, Sawtooth up, Sawtooth down, Random hold, Random smooth |
| attack, hold, release | Percentages of one cycle totaling at most 100. Rest is implicit. |
| attackCurve, releaseCurve | Linear, Exponential or Smoothstep |
| outputs | Array of parameter, from and to in destination units |

Numeric controls except count are eligible destinations. Minimum flight length clamps to the effective maximum on crossing. Signed pointer sliders snap near zero. Numeric entry, arrows and modulation bypass the detent. The store holds manual values. The simulation consumes PerformanceState.effective. Future hardware writes should respect PerformanceState.owners. BPM, transition length and future pad assignments belong to the bank. Individual knob mappings will belong to slots.

## Reference

| Key | Label | Default | Bounds or choices | Step | Meaning |
|---|---|---|---|---|---|
| mu | Lévy exponent | 1.6 | 0 to 4 | 0.01 | Higher values make long flights less frequent. |
| min | Minimum length | 3 | 1 to 1414 | 1 | Shortest possible flight in grid units. |
| max | Maximum length | 350 | 1 to 1414 | 1 | Longest possible flight in grid units. |
| momentum | Momentum | 3 | -10 to 10 | 0.01 | Positive continues forward. Negative favors reversal. |
| centering | Centering | 2 | -3 to 3 | 0.01 | Positive attracts inward. Negative pushes outward. |
| curl | Curl | 4 | -4 to 4 | 0.01 | Positive favors counterclockwise orbits. Negative favors clockwise. |
| centerPower | Centering exponent | 1 | 0 to 4 | 0.01 | Higher values weaken centering near the origin. Zero gives constant strength. |
| curlPower | Curl exponent | 0 | 0 to 4 | 0.01 | Higher values weaken curl near the origin. Zero gives constant strength. |
| speed | Speed | 200 | 0 to 2000 | 1 | Distance traveled per second in grid units. |
| count | Particles | 10 | 1 to 100 | 1 | Adds or removes particles without resetting the others. |
| fps | Frame limit | 60 | 30, 60, 120, Display | — | Limits drawing frequency without changing travel speed. |
| half | Half-life | 3 | 0.05 to 30 (log) | 0.01 | Seconds for trail brightness to halve. |
| colorTime | Color time | 1.5 | 0.05 to 30 (log) | 0.01 | Seconds to reach 63% of the color gradient. |
| width | Width | 1.5 | 0.25 to 3 | 0.05 | Trail width in screen pixels. |
| intensity | Intensity | 1 | 0 to 5 | 0.01 | Light emitted by a single trail. |
| add | Additive blending | true | on/off | — | Sum overlapping light instead of keeping peak channels. |
| density | Density response | 1 | 0 to 2 | 0.01 | Below one softens overlaps. Above one brightens them. |
| palette | Colormap | Plasma | Viridis, Plasma, Inferno, Magma, Cividis, Turbo, Jet, Hot, Cool, Twilight, Hsv, Gray, P1 Green, P3 Amber, Blue, Ice, Violet, Red, Pink, White | — | Colors from oldest to newest. |
| phase | Palette phase | 0 | 0 to 1 | 0.001 | Shift the gradient along the trail. |
| cycle | Cycle speed | 0 | -1 to 1 | 0.001 | Full forward-and-back palette cycles per second. |
| exposure | Exposure | 1 | 0.01 to 10 (log) | 0.01 | Brightness of the combined image. |
| bloom | Bloom | true | on/off | — | Spread highlights into surrounding pixels. |
| strength | Bloom intensity | 0.8 | 0 to 5 | 0.01 | Amount of glow mixed into the image. |
| radius | Bloom radius | 12 | 1 to 64 | 1 | Glow reach in screen pixels. |
| threshold | Bloom threshold | 0.6 | 0 to 3 | 0.01 | Minimum brightness that produces glow. |
| dots | Display | White | White, Identity, Hidden | — | Draw white dots, stable identity colors or trails alone. |
| size | Size | 2 | 1 to 8 | 0.25 | Particle diameter in screen pixels. |
| rotate | Rotation | false | on/off | — | Rotate old trails around the center. |
| rotation | Rotation rate | 0.2 | -2 to 2 | 0.01 | Radians per second of trail age. |
| zooming | Zoom | false | on/off | — | Expand or contract older trails. |
| zoom | Zoom rate | 0.06 | -0.5 to 0.5 | 0.001 | Exponential scale per second of age. |
| warping | Distortion | false | on/off | — | Bend old trails with a wave field. |
| warp | Displacement | 25 | 0 to 150 | 1 | Maximum displacement per axis in grid units. |
| spreading | Diffusion | false | on/off | — | Gradually widen older trails up to 3 px. |
