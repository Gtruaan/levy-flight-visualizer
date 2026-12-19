# Input fields

Edit `src/parameters/definitions.ts` to change a default, step, range, group, option or tooltip. The keys form the TypeScript union `Id`. Each field's default determines its value type in `Parameters`. Choices are strings checked against their option lists at runtime.

## Adding a control

1. Declare a field with the number, toggle or list helper. Reuse a group or assign its tab in `src/ui/controls.ts`. New groups default to Appearance.
2. Consume the field in the simulation or renderer. Read flight parameters at turns and drawing parameters at render time. No update flags are required.
3. Add a test for its limits and update the reference below. Saved presets merge over defaults so existing ones can omit new fields.

## Validation and integration

Use `store.set('speed', 300)` or `store.update({curl: -3, momentum: 4})`. Numeric values must be finite. The store rounds to the configured step, clamps limits and prevents the minimum crossing the maximum. An invalid pair in one patch rejects the whole change. Invalid choices and non-boolean toggles throw. Read current values with `store.get` or `store.current`. Subscribe for changes with `store.subscribe(fn)` and call its returned function to unsubscribe.

A future controller can call `store.setNormalized('curl', 0.5)` to select zero. The normalized input is clamped to [0,1]. Linear controls use min + fraction × range. Log controls use min × (max/min)^fraction. For a paired MIDI CC use (128 × MSB + LSB)/16383. Keep MIDI parsing outside the store. No MIDI device access is requested in this release.

User presets are JSON pairs of names and full snapshots in localStorage under `levy.presets.v1`. Save overwrites the selected user entry. Save As creates a name. Desktop and Vite use separate storage origins.

Signed sliders snap to zero near the middle. Use arrow keys or numeric entry for small offsets. Old presets ignore removed fields and clamp to current limits.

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
