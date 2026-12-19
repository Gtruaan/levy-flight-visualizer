import maps from "./maps.json";
export const palettes: Record<string, string[]> = {
  ...maps,
  "P1 Green": ["#001005", "#00551c", "#00ff55", "#d5ffdf"],
  "P3 Amber": ["#170700", "#783000", "#ffad00", "#fff1bd"],
  Blue: ["#000618", "#002ea8", "#168bff", "#d3eeff"],
  Ice: ["#00121c", "#006d87", "#00eeff", "#e8ffff"],
  Violet: ["#0c001a", "#47008d", "#b335ff", "#f6e5ff"],
  Red: ["#180000", "#880000", "#ff2410", "#ffe4d5"],
  Pink: ["#15000d", "#89004b", "#ff28ae", "#ffe4f8"],
  White: ["#080808", "#505050", "#bbbbbb", "#ffffff"],
};
export function gradient(name: string) {
  return "linear-gradient(to right," + palettes[name].join(",") + ")";
}
