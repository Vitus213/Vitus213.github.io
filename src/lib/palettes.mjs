import { flavors } from "@catppuccin/palette";

// Base, text, muted, accent, blue, green, amber, red. Sources linked in README.
const roles = ["base", "text", "muted", "accent", "blue", "green", "amber", "red"];
const cat = ({ colors: c }) => [c.base, c.text, c.subtext1, c.mauve, c.blue, c.green, c.peach, c.red].map(color => color.hex);
const palettes = {
  catppuccin: [cat(flavors.latte), cat(flavors.mocha)],
  gruvbox: [
    ["#fbf1c7", "#3c3836", "#504945", "#8f3f71", "#076678", "#79740e", "#af3a03", "#9d0006"],
    ["#282828", "#ebdbb2", "#d5c4a1", "#fe8019", "#83a598", "#b8bb26", "#fabd2f", "#fb4934"],
  ],
  tokyo: [
    ["#e1e2e7", "#3760bf", "#6172b0", "#7847bd", "#006a83", "#587539", "#b15c00", "#d20065"],
    ["#1a1b26", "#c0caf5", "#a9b1d6", "#7aa2f7", "#7dcfff", "#9ece6a", "#ff9e64", "#f7768e"],
  ],
  dracula: [
    ["#fffbeb", "#1f1f1f", "#6c664b", "#644ac9", "#036a96", "#14710a", "#a34d14", "#cb3a2a"],
    ["#282a36", "#f8f8f2", "#6272a4", "#bd93f9", "#8be9fd", "#50fa7b", "#ffb86c", "#ff5555"],
  ],
};

// Adjust luminance at build time, leaving headroom for tinted controls and backgrounds.
const rgb = hex => hex.slice(1).match(/../g).map(pair => parseInt(pair, 16));
function luminance(channels) {
  return channels.reduce((sum, byte, i) => {
    const c = byte / 255;
    return sum + [0.2126, 0.7152, 0.0722][i] * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  }, 0.05);
}
function rule(selector, colors, dark) {
  const base = luminance(rgb(colors[0]));
  const declarations = colors.map((hex, i) => {
    const original = rgb(hex);
    let value = original;
    for (let step = 1; i && step <= 100; step++) {
      const ratio = luminance(value) / base;
      if (Math.max(ratio, 1 / ratio) >= 6.3) break;
      value = original.map(c => Math.round(c + ((dark ? 255 : 0) - c) * step / 100));
    }
    return `--${roles[i]}:rgb(${value.join(" ")})`;
  });
  return `${selector}{${declarations.join(";")}}`;
}
export const paletteCSS = Object.entries(palettes).map(([name, [light, dark]]) => {
  const selector = name === "catppuccin" ? ":root" : `html[data-palette=${name}]`;
  return rule(selector, light, false) + rule(selector + ".dark", dark, true);
}).join("");
