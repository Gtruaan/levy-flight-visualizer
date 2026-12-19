import {lookup} from "./rendering/palette"
import "./styles/win95.css";
import "./styles/layout.css";
import { Store } from "./parameters/store";
import { Simulation } from "./simulation/simulation";
import { controls, el } from "./ui/controls";
const store = new Store(),
  p = store.current;
import { Trails } from "./rendering/trailHistory";
import { renderer } from "./rendering/renderer";
const paths = new Trails();
let sim = new Simulation(p, paths.record);
const render = renderer(el<HTMLCanvasElement>("canvas"));
function draw() {
  render(sim, paths, p,lookup(p.palette));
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
controls(store, {
  Pause: toggle,
  Reset: () => {
    paths.paths.clear();
    sim = new Simulation(p, paths.record);
  },
  "Clear trails": clear,
});
let speed = p.speed;
store.subscribe(() => {
  if (speed !== p.speed) {
    paths.mark(sim);
    speed = p.speed;
  }
  sim.resize();
  paths.prune(sim);
});
window.onkeydown = (e) => {
  if (e.code === "Space" && document.activeElement === document.body) {
    e.preventDefault();
    toggle();
  }
  if (
    e.key === "F11" ||
    (e.key === "f" && document.activeElement === document.body)
  ) {
    e.preventDefault();
    if (document.fullscreenElement) document.exitFullscreen();
    else el("#stage").requestFullscreen();
  }
};
let limit = "", due = 0;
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
  if (!paused && dt < 0.5) sim.advance(dt);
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
