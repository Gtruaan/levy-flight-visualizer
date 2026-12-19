import "./styles/win95.css";
import "./styles/layout.css";
import { Store } from "./parameters/store";
import { Simulation } from "./simulation/simulation";
import { controls, el } from "./ui/controls";
import { PerformanceState } from "./presets/transitions";
import { restore } from "./presets/persistence";
import { scopes } from "./ui/oscilloscopes";
import { fullscreen } from "./ui/fullscreen";
const store = new Store();
const state = new PerformanceState(restore()),
  p = state.effective;
const savedLimit = localStorage.getItem("levy.fps");
if (savedLimit && ["30", "60", "120", "Display"].includes(savedLimit))
  p.fps = store.current.fps = savedLimit;
const performanceScope = scopes(el<HTMLCanvasElement>("#performance"), state);
import { Trails } from "./rendering/trailHistory";
import { renderer } from "./rendering/renderer";
const paths = new Trails();
let sim = new Simulation(p, paths.record);
const render = renderer(el<HTMLCanvasElement>("canvas"));
function draw() {
  render(sim, paths, p, state.palette);
  if (document.fullscreenElement?.classList.contains("performance"))
    performanceScope();
  else refresh();
}
function clear() {
  paths.clear(sim);
}
let paused = false;
function toggle() {
  paused = !paused;
  el("#Pause").textContent = paused ? "Resume" : "Pause";
  el("#state").textContent = paused ? "Paused" : "Running";
}
const refresh = controls(state, store, {
  Pause: toggle,
  Reset: () => {
    paths.paths.clear();
    sim = new Simulation(p, paths.record);
  },
  "Clear trails": clear,
});
let speed = p.speed;
fullscreen(toggle);
function advance(dt: number) {
  state.tick(dt);
  if (speed !== p.speed) {
    paths.mark(sim);
    speed = p.speed;
  }
  if (sim.particles.length !== p.count) {
    sim.resize();
    paths.prune(sim);
  }
  if (dt) sim.advance(dt);
}
let limit = "",
  due = 0;
let last = performance.now(),
  stamp = last,
  frames = 0;
function frame(now: number) {
  requestAnimationFrame(frame);
  if (limit !== p.fps) {
    limit = p.fps;
    due = stamp = now;
    frames = 0;
  }
  if (limit !== "Display") {
    // Advance a deadline to avoid accumulating refresh jitter.
    const interval = 1000 / Number(limit);
    if (now + 0.5 < due) return;
    due += interval * (1 + Math.floor((now + 0.5 - due) / interval));
  }
  const dt = (now - last) / 1000;
  last = now;
  advance(!paused && dt < 0.5 ? dt : 0);
  draw();
  el("#population").textContent =
    p.count + (p.count === 1 ? " particle" : " particles");
  frames++;
  if (now - stamp >= 500) {
    el("#fpsReadout").textContent =
      Math.round((frames * 1000) / (now - stamp)) + " FPS";
    frames = 0;
    stamp = now;
  }
}
requestAnimationFrame(frame);
