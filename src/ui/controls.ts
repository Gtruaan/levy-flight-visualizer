import { ids, definitions } from "../parameters/definitions";
import { Store } from "../parameters/store";
import { gradient } from "../rendering/colormaps";
import { presets } from "../presets/storage";
export const el = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;
function help(row: HTMLElement, text: string) {
  const tip = el("#tip");
  let timer = 0;
  const hide = () => {
    clearTimeout(timer);
    tip.hidden = true;
  };
  const show = () => {
    hide();
    timer = window.setTimeout(() => {
      const rect = row.getBoundingClientRect();
      tip.textContent = text;
      tip.hidden = false;
      tip.style.left =
        Math.min(rect.left, innerWidth - tip.offsetWidth - 5) + "px";
      tip.style.top =
        Math.min(rect.bottom + 3, innerHeight - tip.offsetHeight - 5) + "px";
    }, 450);
  };
  row.addEventListener("focusin", show);
  row.addEventListener("focusout", hide);
  row.onmouseenter = show;
  row.onmouseleave = row.onpointerdown = hide;
}
export function controls(store: Store, actions: Record<string, () => void>) {
  const panel = el("article"),
    menu = el("menu");
  const refresh: (() => void)[] = [];
  const pages = ["Dynamics", "Simulation", "Appearance", "Other"].map(
    (name, i) => {
      const tab = document.createElement("button"),
        page = document.createElement("div");
      tab.role = "tab";
      tab.textContent = name;
      menu.append(tab);
      panel.append(page);
      tab.onclick = () => {
        Array.from(menu.children).forEach((t, j) =>
          t.setAttribute("aria-selected", String(i === j)),
        );
        pages.forEach((p) => (p.hidden = p !== page));
        panel.scrollTop = 0;
        el("#tip").hidden = true;
      };
      return page;
    },
  );
  el<HTMLButtonElement>("menu button").click();
  const groups = new Map<string, HTMLElement>();
  for (const k of ids) {
    const d = definitions[k];
    if (!groups.has(d.group)) {
      const field = document.createElement("fieldset");
      field.innerHTML = "<legend>" + d.group + "</legend>";
      const page = [
        "Flight length",
        "Distance dependence",
        "Direction",
      ].includes(d.group)
        ? 0
        : d.group === "Movement"
          ? 1
          : 2;
      pages[page].append(field);
      groups.set(d.group, field);
    }
    const row = document.createElement("div");
    groups.get(d.group)!.append(row);
    help(row, d.tip);
    const label = '<label for="' + k + '">' + d.label + "</label>";
    if ("min" in d) {
      row.className = "slider";
      row.innerHTML =
        '<div class="row">' +
        label +
        '<input type="text" class="value" aria-label="' +
        d.label +
        ' value"></div><input id="' +
        k +
        '" type="range" min="0" max="10000">';
      const [box, range] = Array.from(row.querySelectorAll("input"));
      if (d.min === -d.max) row.classList.add("signed");
      range.oninput = () => {
        const value = range.valueAsNumber / 10000;
        // Catch within ~2 px, then hold until the pointer moves ~3 px away.
        const zero = store.get(k) === 0;
        const snap =
          d.min === -d.max && Math.abs(value - 0.5) < (zero ? 0.011 : 0.007);
        store.setNormalized(k, snap ? 0.5 : value);
      };
      range.onkeydown = (event) => {
        const sign = {
          ArrowRight: 1,
          ArrowUp: 1,
          ArrowLeft: -1,
          ArrowDown: -1,
        }[event.key];
        if (!sign) return;
        event.preventDefault();
        store.set(k, Number(store.get(k)) + sign * d.step);
      };
      box.onchange = () => {
        if (box.value.trim() && Number.isFinite(+box.value))
          store.set(k, +box.value);
        box.value = String(store.get(k));
      };
      box.onkeydown = (e) => {
        if (e.key === "Enter") box.blur();
      };
      refresh.push(() => {
        const v = Number(store.get(k));
        box.value = String(v);
        range.value = String(
          10000 *
            (d.log
              ? Math.log(v / d.min) / Math.log(d.max / d.min)
              : (v - d.min) / (d.max - d.min)),
        );
        range.setAttribute("aria-valuetext", String(v));
      });
    } else if ("options" in d) {
      row.innerHTML =
        '<div class="row">' + label + '<select id="' + k + '"></select></div>';
      const select = row.querySelector("select")!;
      for (const name of d.options) {
        const option = new Option(name);
        if (k === "palette") option.style.backgroundImage = gradient(name);
        select.add(option);
      }
      select.onchange = () => store.set(k, select.value);
      const preview = document.createElement("div");
      if (k === "palette") {
        row.append(preview);
        preview.style.height = "12px";
      }
      refresh.push(() => {
        select.value = String(store.get(k));
        if (k === "palette") preview.style.background = gradient(select.value);
      });
    } else {
      row.innerHTML =
        '<div class="row"><input type="checkbox" id="' +
        k +
        '">' +
        label +
        "</div>";
      const input = row.querySelector("input")!;
      input.onchange = () => store.set(k, input.checked);
      refresh.push(() => (input.checked = Boolean(store.get(k))));
    }
  }
  const buttons = document.createElement("div");
  buttons.className = "actions";
  for (const [label, fn] of Object.entries(actions)) {
    const b = document.createElement("button");
    b.textContent = label;
    b.id = label.split(" ")[0];
    b.onclick = fn;
    buttons.append(b);
  }
  pages[1].append(buttons);
  const other = pages[3];
  other.innerHTML =
    '<fieldset><legend>Presets</legend><select aria-label="Presets" id="names" size="11"></select><div class="row"><label for="name">Name</label><input id="name" type="text" maxlength="64"></div><div class="actions"><button>Load</button><button>Save</button><button>Save As</button><button>Delete</button></div></fieldset>';
  const names = el<HTMLSelectElement>("#names"),
    name = el<HTMLInputElement>("#name"),
    lib = presets();
  const [load, save, saveAs, remove] = Array.from(
    other.querySelectorAll("button"),
  );
  const select = () => {
    name.value = names.value;
    save.disabled = remove.disabled = !lib.editable(names.value);
  };
  const rebuild = (n = "Default") => {
    names.replaceChildren(...lib.names().map((s) => new Option(s)));
    names.value = n;
    select();
  };
  names.onchange = select;
  rebuild();
  load.onclick = () => store.update(lib.load(names.value));
  names.ondblclick = () => load.click();
  save.onclick = () => lib.save(names.value, store.current);
  saveAs.onclick = () => {
    const n = name.value.trim();
    if (lib.names().includes(n)) return alert("Choose a different name.");
    try {
      lib.save(n, store.current);
      rebuild(n);
    } catch (e) {
      alert(String(e));
    }
  };
  remove.onclick = () => {
    if (confirm("Delete " + names.value + "?")) {
      lib.remove(names.value);
      rebuild();
    }
  };
  const sync = () => refresh.forEach((f) => f());
  store.subscribe(sync);
  sync();
  const action = (window as Window & { windowAction?: (s: string) => void })
    .windowAction;
  if (!action) el(".title-bar-controls").hidden = true;
  else
    document
      .querySelectorAll<HTMLButtonElement>("header button")
      .forEach((b) => (b.onclick = () => action(b.ariaLabel!)));
}
