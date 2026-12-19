# Lévy Flight Visualizer

A desktop instrument for exploring finite-speed, reflected Lévy walks. Ten independent particles start at uniform random positions in a square. Adjust Dynamics to change their paths or Appearance to redraw the same histories.

## Run

Use Node 22.12+ and npm. Development and packaging were checked on Apple Silicon with Node 22.23.5.

```sh
npm ci
npm test
npm start
```

`npm run dev` serves the renderer with Vite for live editing. `npm run build` type-checks and bundles. `npm run package` creates the desktop application in `out/` for the current platform. Electron may download its runtime on first launch. The package is a local development build without Developer ID signing or notarization. The npm override selects a patched tar for node-gyp in the build toolchain.

## Perform

Start in **Other**. Slot 01, Vortex, slowly reverses curl. Slot 02, Pulse, drives exposure, bloom and speed with the same peak. Switch between them at any time. Try 120 BPM with a four-beat transition for a two-second fade.

| Key | Action |
|---|---|
| F or F11 | Simulation fullscreen |
| Shift+F or Shift+F11 | Simulation and eight scrolling scopes |
| Escape | Return to the editor |
| Space | Pause or resume the shared clock and simulation |

Reset in Simulation reinitializes particles while keeping the beat. Clear trails preserves the current flights. Speed zero leaves the clock and trail aging running. Sync in Other sets the beat to zero without restarting the current fade.

### Modulation

Select a trace in LFOs to edit its channel. The cursor shows the current output, with two beats of history and two of prediction for the current settings. The whole trace uses the active palette at $0.25+0.5s$ for output $s$. Its color ignores trail cycling. Dim channels are disabled.

Set Wave or Peaks, a rate in cycles per beat and a phase offset. Add destinations in Outputs and edit each From and To value. Invert a single route by swapping endpoints, or invert all routes by crossing the oscillator's minimum and maximum. The active owner locks the destination until disabled or disconnected. Changes to flight parameters still take effect at each particle's next turn.

At each drawn frame, add $\Delta t \cdot BPM/60$ to the beat counter $b$. Each channel samples $q=\mathrm{frac}(mb+\phi/360)$ and maps shape $w(q)$ to $s=l+(h-l)w(q)$ with endpoints expressed as fractions. Random waves use a session-specific value for each slot, channel and cycle. Fast rates can alias and narrow peaks can fall between frames. Increase the frame limit, reduce the rate or lengthen the envelope if needed.

### Presets and transitions

Each occupied slot has a working copy. An asterisk indicates changes. Switch freely during performance. **Save** persists the working copy, **Revert** restores the saved version and **Save to** duplicates into another slot and activates it. Unsaved edits last until the app closes. Empty slots ignore normal clicks.

Switching immediately starts a fade lasting the selected number of beats. Its duration is captured on selection. Both configurations evaluate at the shared beat. For progress $u$, the mix weight is $3u^2-2u^3$. Linear sliders mix in native units, logarithmic sliders in log space. Population rounds to whole particles. Discrete settings switch immediately except palettes, which mix in linear RGB. Interrupting a fade captures the current blended values and palette as the next starting point. Trails persist for surviving particles.

Export writes all 16 working configurations, including unsaved edits, global tempo, duration and the active slot to readable JSON. It never commits edits locally. Import validates the entire bank, offers a backup and replaces all slots. Clock phase, particles, trails, random state, in-progress transitions and display preferences stay out of exports.

See [input fields](docs/parameters.md) and the [project map](docs/project-map.md).

## Flight distribution

Coordinates are continuous in $[-500,500]^2$ with positive $y$ upward. The grid spacing is one. Independently at each turn draw integer length $k$ with

$$
P(K=k)=\frac{k^{-\mu}}{\sum_{j=k_{min}}^{k_{max}}j^{-\mu}}.
$$

The upper slider limit of 1414 is the floored diagonal. The engine caches a cumulative sum and uses binary search. At constant speed $s$ the duration is $k/s$. Short flights finish sooner. In a time sample long flights are therefore overrepresented relative to the turn distribution.

## Heading

Let $m$ be the incoming unit heading after any wall bounces, $r=\|x\|$, $e=x/r$, $J(x,y)=(-y,x)$ and $\rho=r/500$. Initialize the incoming heading uniformly. At the origin omit both spatial terms. Elsewhere compute

$$
\eta=w_m m - w_c\rho^{p_c}e + w_q\rho^{p_q}Je.
$$

For a candidate heading $d=(\cos\theta,\sin\theta)$ each directional preference contributes a factor $\exp(d\cdot\eta_j)$. Multiplication sums their vectors in the exponent. Thus $\kappa=\|\eta\|$, $\phi=\operatorname{atan2}(\eta_y,\eta_x)$, and

$$
p(\theta)=\frac{\exp(\kappa\cos(\theta-\phi))}{2\pi I_0(\kappa)}.
$$

Opposing preferences can cancel. For $\kappa<10^{-8}$ sample uniformly. Otherwise use Best–Fisher rejection sampling. Negative weights reverse preferences. Zero powers give constant radial strength and the corners reach $\rho=\sqrt{2}$. A finite tangential flight increases squared radius by $k^2$ before reflections. No correction or respawning is applied.

## Motion and timing

Consume $s\Delta t$ independently per particle, stopping at each wall or flight endpoint. At a wall reverse the normal component, or both components for a corner. When a turn coincides with a wall, reflect first. Only completed flights resample. Frames with a gap of at least half a second are treated as suspension. Changing count adds uniform random particles or removes the most recently added. Particles never interact.

## Trail rendering

Each history stores packed Float64 triples of position and simulation time at turns, collisions and speed changes. Append a temporary head for drawing. Keep at most 65,536 vertices per particle and approximately 240 seconds, with a predecessor for interpolation. At extreme turn rates the point cap shortens history. Draw the latest eight half-lives and subdivide long segments for nonlinear effects.

WebGL2 renders instanced strips into a linear RGBA16F target. At age $a$ opacity scales as $2^{-a/H}$ and the palette coordinate as $\exp(-a/T_c)$, with fresh vertices on the right of the preview. Rotation uses $\omega a$, zoom uses $\exp(za)$ with a bounded exponent, and a sinusoidal displacement grows as $1-\exp(-a)$. Mirrored palette sampling travels forward and back each cycle without jumping between endpoints. Diffusion caps the full width at 3 CSS pixels and grows half-width from $w$ to $\sqrt{w^2+2Da}$ and reduces intensity by the inverse width ratio. These effects never change simulated positions.

Accumulate light additively or by channel maximum. Scale by $\max(1,\alpha)^{d-1}$ for density response. Threshold and blur highlights in two passes at reduced resolution. Apply $1-\exp(-E C)$, approximate display gamma and draw particle dots last. Rebuild the image each frame so changing a palette recolors existing trails. Requires WebGL2 with floating-point render targets.

## Credits

Classic controls and pixel fonts use [98.css](https://github.com/jdan/98.css) with local Windows 95 overrides. Scientific ramps were sampled from Matplotlib at 256 evenly spaced points. See LICENSE-98css and LICENSE-matplotlib. The other ramps are custom.
