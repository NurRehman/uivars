// Color math. All mixing happens in HSL and is labeled as such.
// This library does not claim OKLCH. HSL mixing is honest, simple and
// predictable, and it keeps the build tool dependency free.

export function hexToRgb(hex) {
  const h = String(hex).replace(/^#/, "");
  if (!/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(h)) throw new Error(`Bad hex color: ${hex}`);
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = parseInt(full, 16);
  return { b: n & 255, g: (n >> 8) & 255, r: (n >> 16) & 255 };
}

export function rgbToHex({ r, g, b }) {
  const c = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`;
}

export function rgbToHsl({ r, g, b }) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, l, s: 0 };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return { h: h * 60, l, s };
}

export function hslToRgb({ h, l, s }) {
  h = ((h % 360) + 360) % 360 / 360;
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const f = (t) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return { b: f(h - 1 / 3) * 255, g: f(h) * 255, r: f(h + 1 / 3) * 255 };
}

export function hexToHsl(hex) {
  return rgbToHsl(hexToRgb(hex));
}

export function hslToHex(hsl) {
  return rgbToHex(hslToRgb(hsl));
}

// Mix two hex colors in HSL. t=0 gives a, t=1 gives b.
export function mix(a, b, t) {
  const ha = hexToHsl(a), hb = hexToHsl(b);
  let dh = hb.h - ha.h;
  if (dh > 180) dh -= 360;
  if (dh < -180) dh += 360;
  return hslToHex({ h: ha.h + dh * t, l: ha.l + (hb.l - ha.l) * t, s: ha.s + (hb.s - ha.s) * t });
}

export function relativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const f = (v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

// WCAG contrast ratio, 1 to 21.
export function contrastRatio(a, b) {
  const la = relativeLuminance(a), lb = relativeLuminance(b);
  const hi = Math.max(la, lb), lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

export function passesAA(fg, bg, large = false) {
  return contrastRatio(fg, bg) >= (large ? 3 : 4.5);
}

// Generate a 50-950 scale from one seed hex by mixing toward white and
// black in HSL. 500 is the seed itself. 50 is lightest, 950 darkest.
const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
export function generateScale(seedHex) {
  const out = {};
  for (const step of STEPS) {
    if (step === 500) { out[step] = seedHex.toLowerCase(); continue; }
    if (step < 500) {
      const t = (500 - step) / 450; // 50 -> 1 (white), 400 -> 0.22
      out[step] = mix(seedHex, "#ffffff", Math.pow(t, 0.85));
    } else {
      const t = (step - 500) / 450; // 600 -> 0.22, 950 -> 1 (black)
      out[step] = mix(seedHex, "#000000", Math.pow(t, 0.9));
    }
  }
  return out;
}
