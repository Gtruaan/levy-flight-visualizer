import { definitions } from "../parameters/definitions";
import { rates, rateNames } from "../modulation/clock";
import { curves, rest, setStage, envelope } from "../modulation/envelopes";
import { targets, type Target } from "../modulation/mappings";
import { waves } from "../modulation/waveforms";
import { assign } from "../parameters/effectiveValues";
import type { PerformanceState } from "../presets/transitions";
import { scopes } from "./oscilloscopes";
export function editor(page: HTMLElement, state: PerformanceState) {
  page.className = "lfoPage";
  page.innerHTML =
    '<canvas class="scopes" title="Select a channel to edit its oscillator."></canvas><div class="editor"></div>';
  const canvas = page.querySelector("canvas")!,
    area = page.querySelector("div")!;
  let id = 1;
  const draw = scopes(canvas, state, () => id);
  canvas.onclick = (e) => {
    id = Math.min(8, 1 + Math.floor((e.offsetY * 8) / canvas.clientHeight));
    area.scrollTop = 0;
    build();
  };
  let lastBpm = 0;
  function build() {
    lastBpm = state.bank.working.global.bpm;
    const pos = area.scrollTop;
    area.replaceChildren();
    const ls = state.active.lfos,
      l = ls[id - 1];
    function group(name: string) {
      const f = document.createElement("fieldset");
      f.innerHTML = "<legend>" + name + "</legend>";
      area.append(f);
      return f;
    }
    function row(parent: HTMLElement, title: string, html: string) {
      const div = document.createElement("div");
      div.className = "row";
      div.title = title;
      div.innerHTML = html;
      parent.append(div);
      return div;
    }
    const general = group("LFO " + id);
    const enable = row(
      general,
      "Apply these outputs and lock their manual controls.",
      '<input type="checkbox" id="enabled"><label for="enabled">Enabled</label>',
    ).querySelector("input")!;
    enable.checked = l.enabled;
    enable.onchange = () => {
      l.enabled = enable.checked;
    };
    function choice(
      parent: HTMLElement,
      k: "mode" | "waveform" | "rate" | "attackCurve" | "releaseCurve",
      name: string,
      options: readonly string[],
      tip: string,
    ) {
      const sel = row(
        parent,
        tip,
        '<label for="' +
          k +
          '">' +
          name +
          '</label><select id="' +
          k +
          '"></select>',
      ).querySelector("select")!;
      options.forEach((s) =>
        sel.add(new Option(k === "rate" ? "×" + s : s, s)),
      );
      sel.value = l[k];
      sel.onchange = () => {
        Object.assign(l, { [k]: sel.value });
        build();
      };
    }
    let preview = () => {};
    function slider(
      parent: HTMLElement,
      k: "minimum" | "maximum" | "phase" | "attack" | "hold" | "release",
      label: string,
      tip: string,
    ) {
      const max = k === "phase" ? 360 : 100;
      const div = row(
        parent,
        tip,
        '<label for="l-' +
          k +
          '">' +
          label +
          '</label><input id="l-' +
          k +
          '" type="range" max="' +
          max +
          '"><input aria-label="' +
          label +
          ' value" type="text" class="value"><span>' +
          (max === 360 ? "°" : "%") +
          "</span>",
      );
      const [r, b] = div.querySelectorAll("input");
      function update(n: number) {
        if (Number.isFinite(n)) {
          n = Math.round(Math.max(0, Math.min(max, n)));
          if (k === "attack" || k === "hold" || k === "release")
            setStage(l, k, n);
          else l[k] = n;
        }
        r.value = b.value = String(l[k]);
        preview();
      }
      r.value = b.value = String(l[k]);
      r.oninput = () => update(+r.value);
      b.onchange = () => update(+b.value);
      b.onkeydown = (e) => {
        if (e.key === "Enter") b.blur();
      };
    }
    choice(
      general,
      "mode",
      "Mode",
      ["Wave", "Peaks"],
      "Choose a periodic wave or repeating peak.",
    );
    choice(general, "rate", "Rate", rateNames, "Cycles per musical beat.");
    slider(
      general,
      "minimum",
      "Minimum",
      "Output at the bottom of the wave. Cross Maximum to invert.",
    );
    slider(general, "maximum", "Maximum", "Output at the top of the wave.");
    slider(
      general,
      "phase",
      "Phase",
      "Advance this oscillator on the shared beat grid.",
    );
    if (l.mode === "Wave")
      choice(general, "waveform", "Waveform", waves, "Shape of one cycle.");
    else {
      const f = group("Envelope");
      const chart = document.createElement("canvas");
      chart.width = 280;
      chart.height = 54;
      chart.title = "One complete attack, hold, release and rest cycle.";
      f.append(chart);
      slider(f, "attack", "Attack", "Rise time as a fraction of the cycle.");
      slider(f, "hold", "Hold", "Time spent at maximum.");
      slider(f, "release", "Release", "Time to return to minimum.");
      const summary = row(
        f,
        "Rest occupies the unused part of each cycle.",
        "",
      );
      choice(
        f,
        "attackCurve",
        "Attack curve",
        curves,
        "Shape of the rising edge.",
      );
      choice(
        f,
        "releaseCurve",
        "Release curve",
        curves,
        "Shape of the falling edge.",
      );
      preview = () => {
        const ctx = chart.getContext("2d")!;
        ctx.fillStyle = "black";
        ctx.fillRect(0, 0, 280, 54);
        ctx.fillStyle = "#496759";
        for (const t of [l.attack, l.attack + l.hold, 100 - rest(l)])
          ctx.fillRect(t * 2.8, 0, 1, 54);
        ctx.beginPath();
        ctx.strokeStyle = "#66ffa4";
        for (let x = 0; x <= 280; x++)
          ctx.lineTo(x, 49 - envelope(l, x / 280) * 44);
        ctx.stroke();
        summary.textContent =
          "Rest " +
          Number(rest(l).toFixed(2)) +
          "% · Cycle " +
          Math.round(60000 / state.bank.working.global.bpm / rates[l.rate]) +
          " ms";
      };
      preview();
    }
    const out = group("Outputs");
    const table = document.createElement("table");
    table.innerHTML =
      "<tr><th>Parameter</th><th>From</th><th>To</th><th></th></tr>";
    out.append(table);
    for (const o of l.outputs) {
      const tr = table.insertRow(),
        d = definitions[o.parameter];
      tr.insertCell().textContent = d.label;
      for (const key of ["from", "to"] as const) {
        const input = document.createElement("input");
        input.type = "text";
        input.className = "value";
        input.value = String(o[key]);
        input.title =
          d.label +
          " at " +
          (key === "from" ? "0%" : "100%") +
          " output (" +
          d.min +
          " to " +
          d.max +
          ").";
        input.onchange = () => {
          if (input.value.trim() && Number.isFinite(+input.value))
            o[key] = Math.max(d.min, Math.min(d.max, +input.value));
          input.value = String(o[key]);
        };
        input.onkeydown = (e) => {
          if (e.key === "Enter") input.blur();
        };
        tr.insertCell().append(input);
      }
      const remove = document.createElement("button");
      remove.textContent = "×";
      remove.title = "Remove " + d.label + " assignment.";
      remove.onclick = () => {
        l.outputs = l.outputs.filter((x) => x !== o);
        build();
      };
      tr.insertCell().append(remove);
    }
    const add = row(
      out,
      "Assign a destination, then edit its endpoints above.",
      '<select aria-label="Destination"></select><button>Add</button>',
    );
    const sel = add.querySelector("select")!;
    for (const k of targets)
      if (!l.outputs.some((o) => o.parameter === k))
        sel.add(new Option(definitions[k].label, k));
    const button = add.querySelector("button")!;
    button.disabled = !sel.options.length;
    button.onclick = () => {
      const k = sel.value as Target,
        d = definitions[k];
      const old = ls.find((x) => x.outputs.some((o) => o.parameter === k));
      if (
        old &&
        !confirm(
          "Move " + d.label + " from LFO " + old.id + " to LFO " + id + "?",
        )
      )
        return;
      assign(ls, l, { parameter: k, from: d.min, to: d.max });
      build();
    };
    area.scrollTop = pos;
  }
  build();
  return {
    build,
    draw() {
      if (lastBpm !== state.bank.working.global.bpm) build();
      draw();
    },
  };
}
