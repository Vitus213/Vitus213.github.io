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

const clamp01 = v => Math.min(1, Math.max(0, v));
const toLinear = c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toSrgb = c => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const apply = (matrix, vector) => matrix.map(row => row.reduce((sum, k, i) => sum + k * vector[i], 0));

// Björn Ottosson's OKLab matrices. https://bottosson.github.io/posts/oklab/
const TO_LMS = [
  [0.4122214708, 0.5363325363, 0.0514459929],
  [0.2119034982, 0.6806995451, 0.1073969566],
  [0.0883024619, 0.2817188376, 0.6299787005],
];
const TO_LAB = [
  [0.2104542553, 0.793617785, -0.0040720468],
  [1.9779984951, -2.428592205, 0.4505937099],
  [0.0259040371, 0.7827717662, -0.808675766],
];
const TO_LRGB = [
  [4.0767416621, -3.3077115913, 0.2309699292],
  [-1.2684380046, 2.6097574011, -0.3413193965],
  [-0.0041960863, -0.7034186147, 1.707614701],
];
const TO_OKLAB = [
  [1, 0.3963377774, 0.2158037573],
  [1, -0.1055613458, -0.0638541728],
  [1, -0.0894841775, -1.291485548],
];

function srgbToLinear([r, g, b]) {
  return [r, g, b].map(c => toLinear(c / 255));
}
function linearToSrgb(linear) {
  return linear.map(toSrgb);
}
function linearToOklab(linear) {
  return apply(TO_LAB, apply(TO_LMS, linear).map(Math.cbrt));
}
function oklabToLinear([L, a, b]) {
  return apply(TO_LRGB, apply(TO_OKLAB, [L, a, b]).map(v => v ** 3));
}
function oklabToOklch([L, a, b]) {
  return { L, C: Math.hypot(a, b), h: Math.atan2(b, a) };
}
function oklchToOklab({ L, C, h }) {
  return [L, C * Math.cos(h), C * Math.sin(h)];
}

const inGamut = srgb => srgb.every(c => c >= 0 && c <= 1);
// Returns sRGB bytes; an out-of-gamut colour keeps its hue and lightness and takes the largest in-gamut chroma.
function toBytes(oklch) {
  const srgbAt = C => linearToSrgb(oklabToLinear(oklchToOklab({ ...oklch, C })));
  let srgb = srgbAt(oklch.C);
  if (!inGamut(srgb)) {
    let low = 0;
    let high = oklch.C;
    for (let i = 0; i < 20; i++) {
      const mid = (low + high) / 2;
      if (inGamut(srgbAt(mid))) low = mid;
      else high = mid;
    }
    srgb = srgbAt(low);
  }
  return srgb.map(c => Math.round(clamp01(c) * 255));
}

function rgb(hex) {
  return hex.slice(1).match(/../g).map(pair => parseInt(pair, 16));
}
function luminance(channels) {
  return channels.reduce((sum, byte, i) => {
    const c = byte / 255;
    return sum + [0.2126, 0.7152, 0.0722][i] * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  }, 0.05);
}
function contrast(c1, c2) {
  return Math.max(c1 / c2, c2 / c1);
}

// Move the lightness of `original` along `dir` (+1 lighter, -1 darker), keeping hue and max chroma, to the boundary where its contrast against `baseLum` meets `target`; contrast must be monotonic along `dir`, rising when `away` is set. Returns a byte colour and its luminance.
function adjustToContrast(original, baseLum, target, dir, away = true) {
  const oklch = oklabToOklch(linearToOklab(srgbToLinear(original)));
  let low = 0;
  let high = 1;
  for (let i = 0; i < 24; i++) {
    const mid = (low + high) / 2;
    const bytes = toBytes({ ...oklch, L: clamp01(oklch.L + dir * mid) });
    if ((contrast(luminance(bytes), baseLum) >= target) !== away) low = mid;
    else high = mid;
  }
  const bytes = toBytes({ ...oklch, L: clamp01(oklch.L + dir * high) });
  return [bytes, luminance(bytes)];
}

function rule(selector, colors, dark) {
  const away = dark ? 1 : -1;
  const base = luminance(rgb(colors[0]));
  const declarations = colors.map((hex, i) => {
    let [value, lum] = [rgb(hex), luminance(rgb(hex))];
    const ratio = () => contrast(lum, base);
    if (i === 1) {
      if (ratio() < 7) [value, lum] = adjustToContrast(value, base, 7.05, away);
      if (dark && ratio() > 11.5) [value, lum] = adjustToContrast(value, base, 11.3, -away, false);
    } else if (i === 2) {
      const target = dark ? 5.5 : 5;
      if (ratio() < target - 0.1) [value, lum] = adjustToContrast(value, base, target, away);
      else if (ratio() > target + 0.15) [value, lum] = adjustToContrast(value, base, target, -away, false);
    } else if (i >= 3 && ratio() < 6.3) {
      [value, lum] = adjustToContrast(value, base, 6.35, away);
    }
    return `--${roles[i]}:rgb(${value.join(" ")})`;
  });
  return `${selector}{${declarations.join(";")}}`;
}
export const paletteCSS = Object.entries(palettes).map(([name, [light, dark]]) => {
  const selector = name === "catppuccin" ? ":root" : `html[data-palette=${name}]`;
  return rule(selector, light, false) + rule(selector + ".dark", dark, true);
}).join("");
