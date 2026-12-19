import { Bank, durations } from "../presets/bank";
import { persist, exportBank, readBank } from "../presets/persistence";
import { parseBank } from "../presets/serialization";
import type { PerformanceState } from "../presets/transitions";
export function bankPanel(
  page: HTMLElement,
  state: PerformanceState,
  changed: () => void,
) {
  page.innerHTML = `<fieldset><legend>Clock</legend>
<div class="row" title="Tempo in beats per minute, shared across all slots."><label for="bpm">BPM</label><input type="range" min="30" max="300" id="bpm"><input type="text" class="value" aria-label="BPM value"><button title="Align all oscillators to beat zero.">Sync</button></div></fieldset>
<fieldset><legend>Transition</legend><div class="row" title="Length of the next preset crossfade."><label for="duration">Duration</label><select id="duration"></select></div></fieldset>
<fieldset><legend>Presets</legend><div class="slots"></div>
<div class="row"><label for="name">Name</label><input type="text" title="Name of the current working copy." id="name" maxlength="64"></div>
<div class="actions"><button title="Save the current edits to this slot.">Save</button><button title="Copy the working configuration to another slot.">Save to...</button><button title="Restore the last saved settings.">Revert</button><button title="Remove this slot.">Clear</button></div></fieldset>
<fieldset><legend>Bank</legend><div class="actions"><button title="Replace all slots from a JSON file.">Import...</button><button title="Export all working configurations to JSON.">Export...</button></div></fieldset>
<dialog class="window"><div class="title-bar">Save to</div><div class="slots"></div><button title="Leave the bank unchanged.">Cancel</button></dialog>`;
  const [bpm, box, name] = page.querySelectorAll("input");
  const [sync, save, copy, revert, clear, load, write, cancel] =
    page.querySelectorAll("button");
  const duration = page.querySelector("select")!,
    dialog = page.querySelector("dialog")!;
  const [grid, dest] = page.querySelectorAll<HTMLDivElement>(".slots");
  durations.forEach((n, i) =>
    duration.add(
      new Option(
        [
          "Instant",
          "1/4 beat",
          "1/2 beat",
          "1 beat",
          "2 beats",
          "4 beats",
          "8 beats",
          "16 beats",
          "32 beats",
        ][i],
        String(n),
      ),
    ),
  );
  function update() {
    const b = state.bank;
    bpm.value = box.value = String(b.working.global.bpm);
    duration.value = String(b.working.global.transitionBeats);
    if (name.value !== b.current.name) name.value = b.current.name;
    for (const g of [grid, dest])
      b.working.presets.forEach(({ id, configuration: c }, i) => {
        const btn = g.children[i] as HTMLButtonElement;
        btn.disabled = g === grid && !c;
        btn.setAttribute("aria-pressed", String(id === b.active));
        btn.title = c?.name ?? "Empty";
        btn.textContent =
          String(id).padStart(2, "0") + (b.dirty(id) ? "*" : "");
      });
    clear.disabled =
      b.working.presets.filter((s) => s.configuration).length === 1;
  }
  function commit() {
    persist(state.bank.snapshot());
    update();
    changed();
  }
  for (let id = 1; id <= 16; id++) {
    const btn = document.createElement("button");
    grid.append(btn);
    btn.onclick = () => {
      if (id === state.bank.active) return;
      state.trigger(id);
      commit();
    };
    const to = document.createElement("button");
    dest.append(to);
    to.onclick = () => {
      if (
        state.bank.working.presets[id - 1].configuration &&
        id !== state.bank.active &&
        !confirm("Overwrite slot " + id + "?")
      )
        return;
      dialog.close();
      state.bank.save(id);
      state.cut();
      commit();
    };
  }
  sync.onclick = () => state.clock.sync();
  function tempo(n: number) {
    if (n >= 30 && n <= 300) state.bank.working.global.bpm = n;
    update();
    persist(state.bank.snapshot());
  }
  bpm.oninput = () => tempo(+bpm.value);
  box.onchange = () => tempo(+box.value);
  box.onkeydown = (e) => {
    if (e.key === "Enter") box.blur();
  };
  duration.onchange = () => {
    state.bank.working.global.transitionBeats = +duration.value;
    persist(state.bank.snapshot());
  };
  name.oninput = () => {
    state.active.name = name.value;
    update();
  };
  save.onclick = () => {
    state.bank.save();
    commit();
  };
  copy.onclick = () => dialog.showModal();
  cancel.onclick = () => dialog.close();
  revert.onclick = () => {
    state.bank.revert();
    state.cut();
    commit();
  };
  clear.onclick = () => {
    if (confirm("Clear slot " + state.bank.active + "?")) {
      state.bank.clear();
      state.cut();
      commit();
    }
  };
  write.onclick = async () => {
    try {
      await exportBank(state.bank.working);
    } catch (e) {
      alert(String(e));
    }
  };
  load.onclick = async () => {
    try {
      const text = await readBank();
      if (text === null) return;
      const next = parseBank(text);
      if (!confirm("Replace all 16 slots with the imported bank?")) return;
      if (
        confirm("Export the current bank first?") &&
        !(await exportBank(state.bank.working))
      )
        return;
      persist(next);
      state.bank = new Bank(next);
      state.cut();
      update();
      changed();
    } catch (e) {
      alert(String(e));
    }
  };
  update();
  return update;
}
