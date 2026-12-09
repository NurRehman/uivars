// Seed a starter tokens.json from one brand hex.

import { contrastRatio, generateScale } from "./color.js";

// Pick the accent text color by measured contrast, not by guess.
// White wins when it passes AA, otherwise dark text on the accent.
function accentFg(accent) {
  return contrastRatio("#ffffff", accent) >= 4.5 ? "#ffffff" : "#0f172a";
}

export function seedTokens(brandHex) {
  const scale = generateScale(brandHex);
  const brand = {};
  for (const [step, value] of Object.entries(scale)) {
    brand[step] = { $type: "color", $value: value };
  }
  return {
    $schema: "https://www.designtokens.org/schema.json",
    $themes: [
      { name: "light", overrides: {} },
      {
        name: "dark",
        overrides: {
          "color.accent": brand[400].$value,
          "color.accent-fg": accentFg(brand[400].$value),
          "color.bg": "#0f172a",
          "color.border": "#334155",
          "color.fg": "#f8fafc",
          "color.fg-muted": "#94a3b8",
          "color.surface": "#1e293b",
        },
        selectedTokenSets: {},
      },
    ],
    color: {
      accent: { $type: "color", $value: "{color.brand.500}" },
      "accent-fg": { $type: "color", $value: "#ffffff" },
      bg: { $type: "color", $value: "#ffffff" },
      border: { $type: "color", $value: "{color.neutral.200}" },
      brand,
      danger: { $type: "color", $value: "#dc2626" },
      fg: { $type: "color", $value: "{color.neutral.900}" },
      "fg-muted": { $type: "color", $value: "{color.neutral.600}" },
      neutral: {
        50: { $type: "color", $value: "#f8fafc" },
        100: { $type: "color", $value: "#f1f5f9" },
        200: { $type: "color", $value: "#e2e8f0" },
        300: { $type: "color", $value: "#cbd5e1" },
        400: { $type: "color", $value: "#94a3b8" },
        500: { $type: "color", $value: "#64748b" },
        600: { $type: "color", $value: "#475569" },
        700: { $type: "color", $value: "#334155" },
        800: { $type: "color", $value: "#1e293b" },
        900: { $type: "color", $value: "#0f172a" },
        950: { $type: "color", $value: "#020617" },
      },
      success: { $type: "color", $value: "#16a34a" },
      surface: { $type: "color", $value: "{color.neutral.50}" },
      warning: { $type: "color", $value: "#d97706" },
    },
    font: {
      family: { sans: { $type: "fontFamily", $value: "Inter, system-ui, sans-serif" } },
      size: {
        md: { $type: "dimension", $value: "16px" },
        sm: { $type: "dimension", $value: "14px" },
      },
    },
    radius: {
      lg: { $type: "dimension", $value: "12px" },
      md: { $type: "dimension", $value: "8px" },
      sm: { $type: "dimension", $value: "4px" },
    },
    spacing: {
      lg: { $type: "dimension", $value: "24px" },
      md: { $type: "dimension", $value: "16px" },
      sm: { $type: "dimension", $value: "8px" },
      xs: { $type: "dimension", $value: "4px" },
    },
  };
}
