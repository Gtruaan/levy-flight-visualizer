import { sample } from "../modulation/lfo";
import type { PerformanceState } from "../presets/transitions";
import { colorAt } from "../rendering/palette";
export function scopes(
  canvas: HTMLCanvasElement,
  state: PerformanceState,
  selected?: () => number,
) {
  const ctx = canvas.getContext("2d")!;
  return () => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight,
      r = devicePixelRatio;
    if (!w || !h) return;
    if (
      canvas.width !== Math.round(w * r) ||
      canvas.height !== Math.round(h * r)
    ) {
      canvas.width = Math.round(w * r);
      canvas.height = Math.round(h * r);
    }
    ctx.setTransform(r, 0, 0, r, 0, 0);
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, w, h);
    const beat = state.clock.beat,
      slot = state.bank.active;
    const row = h / 8,
      label = selected ? 22 : 38,
      width = w - label - 5,
      center = label + width / 2;
    ctx.font = selected
      ? '11px "Pixelated MS Sans Serif"'
      : "bold 16px monospace";
    ctx.textBaseline = "middle";
    for (const l of state.active.lfos) {
      const y = (l.id - 1) * row,
        mid = y + row / 2;
      const s = sample(l, beat, slot);
      const color = colorAt(state.palette, s);
      const level = l.enabled ? 1 : 0.28;
      ctx.strokeStyle = ctx.fillStyle = color;
      ctx.globalAlpha = selected?.() === l.id ? 1 : level * 0.56;
      ctx.lineWidth = selected?.() === l.id ? 2 : 1;
      ctx.strokeRect(1, y + 1, w - 2, row - 2);
      ctx.globalAlpha = level;
      ctx.fillText(String(l.id).padStart(2, "0"), selected ? 4 : 8, mid);
      ctx.fillStyle = "#adc6ce";
      for (let j = Math.ceil((beat - 2) * 4); j <= (beat + 2) * 4; j++) {
        ctx.globalAlpha = j % 16 === 0 ? 0.48 : j % 4 === 0 ? 0.27 : 0.085;
        ctx.fillRect(
          Math.round(center + ((j / 4 - beat) * width) / 4),
          y + 2,
          1,
          row - 4,
        );
      }
      ctx.globalAlpha = 0.55;
      ctx.fillRect(center, y + 2, 1, row - 4);
      ctx.globalAlpha = level;
      const height = row - (selected ? 10 : 22);
      const ordinate = (value: number) => mid + (0.5 - value) * height;
      ctx.beginPath();
      const steps = Math.max(512, Math.ceil(width));
      for (let x = 0; x <= steps; x++) {
        const f = x / steps;
        ctx.lineTo(
          label + width * f,
          ordinate(sample(l, beat + 4 * f - 2, slot)),
        );
      }
      ctx.lineWidth = selected ? 1.3 : 2;
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(center, ordinate(s), selected ? 2 : 3.5, 0, 2 * Math.PI);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };
}
