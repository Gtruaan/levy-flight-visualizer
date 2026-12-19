import { program, target, texture } from "./webgl";
import { Geometry } from "./trailGeometry";
import { palettes } from "./colormaps";
import type { Simulation } from "../simulation/simulation";
import type { Parameters } from "../parameters/definitions";
import type { Trails } from "./trailHistory";
import vert from "./shaders/trail.vert?raw";
import frag from "./shaders/trail.frag?raw";
import fullscreen from "./shaders/fullscreen.vert?raw";
import composite from "./shaders/composite.frag?raw";
import blur from "./shaders/blur.frag?raw";
import dots from "./shaders/particles.vert?raw";
import dotFrag from "./shaders/particles.frag?raw";
export function renderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false })!;
  if (!gl?.getExtension("EXT_color_buffer_float"))
    throw Error("WebGL2 float targets required");
  const trail = program(gl, vert, frag),
    combine = program(gl, fullscreen, composite),
    points = program(gl, dots, dotFrag),
    filter = program(gl, fullscreen, blur);
  const light = target(gl),
    horizontal = target(gl),
    vertical = target(gl);
  const palette = texture(gl),
    geometry = new Geometry();
  // A mirrored texture traverses the ramp twice per period, with no endpoint jump.
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
  let cyclePhase = 0,
    previousTime = 0;
  let last = "";
  function buffer(instanced: boolean) {
    const vao = gl.createVertexArray(),
      buf = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    for (let i = 0; i < (instanced ? 2 : 1); i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(
        i,
        3,
        gl.FLOAT,
        false,
        instanced ? 24 : 12,
        i * 12,
      );
      gl.vertexAttribDivisor(i, Number(instanced));
    }
    return (data: Float32Array) => {
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STREAM_DRAW);
    };
  }
  const segments = buffer(true),
    heads = buffer(false);
  return (sim: Simulation, paths: Trails, p: Parameters) => {
    const css = canvas.clientWidth,
      n = Math.round(css * devicePixelRatio),
      ratio = n / css;
    if (!n) return;
    if (canvas.width !== n) canvas.width = canvas.height = n;
    if (sim.time < previousTime) cyclePhase = 0;
    cyclePhase =
      (cyclePhase + Math.max(0, sim.time - previousTime) * p.cycle) % 1;
    previousTime = sim.time;
    light.bind(n);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.blendEquation(p.add ? gl.FUNC_ADD : gl.MAX);
    trail.use({
      resolution: n,
      ratio,
      width: p.width,
      clock: sim.time,
      rotation: p.rotate ? p.rotation : 0,
      zoom: p.zooming ? p.zoom : 0,
      warp: p.warping ? p.warp : 0,
      spread: p.spreading ? 0.25 : 0,
      halfLife: p.half,
      colorTime: p.colorTime,
      phase: 2 * (p.phase + cyclePhase),
      intensity: p.intensity,
    });
    trail.texture("palette", 0, palette);
    if (last !== p.palette) {
      last = p.palette;
      const colors = palettes[last];
      const data = new Uint8Array(
        colors.flatMap((c) => [
          ...c
            .slice(1)
            .match(/../g)!
            .map((x) => parseInt(x, 16)),
          255,
        ]),
      );
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.SRGB8_ALPHA8,
        colors.length,
        1,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        data,
      );
    }
    segments(geometry.build(sim, paths, p));
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, geometry.size / 6);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(null);
    const quad = () => gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (p.bloom) {
      const m = Math.ceil(n / 3),
        r = p.radius / css;
      horizontal.bind(m);
      filter.use({ stepX: r, stepY: 0, threshold: p.threshold });
      filter.texture("image", 0, light.tex);
      quad();
      vertical.bind(m);
      filter.use({ stepX: 0, stepY: r, threshold: 0 });
      filter.texture("image", 0, horizontal.tex);
      quad();
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, n, n);
    combine.use({
      density: p.density,
      exposure: p.exposure,
      strength: p.bloom ? p.strength : 0,
    });
    combine.texture("image", 0, light.tex);
    combine.texture("glow", 1, p.bloom ? vertical.tex : light.tex);
    quad();
    if (p.dots !== "Hidden") {
      gl.enable(gl.BLEND);
      gl.blendEquation(gl.FUNC_ADD);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      points.use({ size: p.size * ratio, identity: +(p.dots === "Identity") });
      heads(new Float32Array(sim.particles.flatMap((a) => [a.x, a.y, a.id])));
      gl.drawArrays(gl.POINTS, 0, sim.particles.length);
    }
  };
}
