import { Bank, type PresetBank } from "./bank";
import { parseBank, serialize } from "./serialization";
const key = "levy.bank.v1";
export function restore() {
  const raw = localStorage.getItem(key);
  return raw ? new Bank(parseBank(raw)) : new Bank();
}
export function persist(b: PresetBank) {
  localStorage.setItem(key, serialize(b));
}
type Files = {
  read: () => Promise<string | null>;
  write: (data: string) => Promise<boolean>;
};
const native = (window as Window & { bankFiles?: Files }).bankFiles;
export async function exportBank(b: PresetBank) {
  const text = serialize(b);
  if (native) return native.write(text);
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  a.download = "levy-bank.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  return true;
}
export async function readBank() {
  if (native) return native.read();
  return new Promise<string | null>((resolve, reject) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.oncancel = () => resolve(null);
    input.onchange = () =>
      input.files?.[0]?.text().then(resolve, reject) ?? resolve(null);
    input.click();
  });
}
