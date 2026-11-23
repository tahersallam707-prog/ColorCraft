export type RGB = { r: number; g: number; b: number };
export type HSL = { h: number; s: number; l: number };

const clamp = (value: number, min = 0, max = 255) => Math.min(max, Math.max(min, value));
export const normalizeHex = (value: string) => {
  let hex = value.trim().replace(/^#/, "");
  if (hex.length === 3) hex = hex.split("").map(part => part + part).join("");
  return /^([0-9a-f]{6})$/i.test(hex) ? `#${hex.toUpperCase()}` : null;
};

export function hexToRgb(hex: string): RGB {
  const normalized = normalizeHex(hex) ?? "#7257FF";
  return {
    r: parseInt(normalized.slice(1, 3), 16),
    g: parseInt(normalized.slice(3, 5), 16),
    b: parseInt(normalized.slice(5, 7), 16),
  };
}

export function rgbToHex({ r, g, b }: RGB) {
  return `#${[r, g, b].map(value => clamp(Math.round(value)).toString(16).padStart(2, "0")).join("").toUpperCase()}`;
}

export function rgbToHsl(rgb: RGB): HSL {
  const r = rgb.r / 255, g = rgb.g / 255, b = rgb.b / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const delta = max - min;
  let h = 0;
  if (delta) {
    if (max === r) h = ((g - b) / delta) % 6;
    else if (max === g) h = (b - r) / delta + 2;
    else h = (r - g) / delta + 4;
    h = Math.round(h * 60);
    if (h < 0) h += 360;
  }
  const l = (max + min) / 2;
  const s = delta === 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));
  return { h, s: Math.round(s * 100), l: Math.round(l * 100) };
}

export function hslToRgb({ h, s, l }: HSL): RGB {
  const hue = ((h % 360) + 360) % 360;
  const saturation = clamp(s, 0, 100) / 100;
  const lightness = clamp(l, 0, 100) / 100;
  const c = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = lightness - c / 2;
  let rgb: RGB;
  if (hue < 60) rgb = { r: c, g: x, b: 0 };
  else if (hue < 120) rgb = { r: x, g: c, b: 0 };
  else if (hue < 180) rgb = { r: 0, g: c, b: x };
  else if (hue < 240) rgb = { r: 0, g: x, b: c };
  else if (hue < 300) rgb = { r: x, g: 0, b: c };
  else rgb = { r: c, g: 0, b: x };
  return { r: (rgb.r + m) * 255, g: (rgb.g + m) * 255, b: (rgb.b + m) * 255 };
}

export function hslToHex(hsl: HSL) { return rgbToHex(hslToRgb(hsl)); }
export function rgba(hex: string, alpha: number) { const { r, g, b } = hexToRgb(hex); return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha))})`; }
export function formatRgb(hex: string) { const { r, g, b } = hexToRgb(hex); return `rgb(${r}, ${g}, ${b})`; }
export function formatHsl(hex: string) { const hsl = rgbToHsl(hexToRgb(hex)); return `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`; }
export function adjustColor(hex: string, saturation: number, lightness: number) { const hsl = rgbToHsl(hexToRgb(hex)); return hslToHex({ h: hsl.h, s: saturation, l: lightness }); }

export function generatePalette(hex: string) {
  const base = rgbToHsl(hexToRgb(hex));
  const harmonies: HSL[] = [
    { h: base.h, s: Math.max(base.s, 52), l: 30 },
    { h: base.h, s: Math.max(base.s, 48), l: 44 },
    { h: base.h, s: Math.max(base.s, 48), l: 58 },
    { h: (base.h + 34) % 360, s: Math.max(base.s, 44), l: 68 },
    { h: (base.h + 188) % 360, s: Math.max(base.s, 42), l: 76 },
    { h: (base.h + 214) % 360, s: Math.max(base.s, 38), l: 88 },
  ];
  return harmonies.map(hslToHex);
}

export function parseRgb(value: string) {
  const match = value.match(/rgb\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/i);
  if (!match) return null;
  return rgbToHex({ r: Number(match[1]), g: Number(match[2]), b: Number(match[3]) });
}

export function parseHsl(value: string) {
  const match = value.match(/hsl\s*\(\s*(-?\d+)\s*,\s*(\d+)%\s*,\s*(\d+)%\s*\)/i);
  if (!match) return null;
  return hslToHex({ h: Number(match[1]), s: Number(match[2]), l: Number(match[3]) });
}
