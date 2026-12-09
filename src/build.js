// Build all outputs from resolved tokens. Every output is plain text
// generated from the same resolved map, so formats cannot drift apart.

import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { applyTheme, getThemes, resolveTokens } from "./resolve.js";
import { exportToFigma } from "./figma.js";
import { themeSnippet } from "./theme.js";

export function toCssVar(name) {
  return `--${name.replace(/\./g, "-")}`;
}

function cssBlock(tokens, selector) {
  const lines = Object.values(tokens)
    .filter((t) => !t.error)
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((t) => `  ${toCssVar(t.name)}: ${t.resolved};`);
  return `${selector} {\n${lines.join("\n")}\n}\n`;
}

function themeSelector(theme) {
  if (theme.name === "light") return ":root";
  if (theme.name === "dark") return '[data-theme="dark"]';
  return `[data-brand="${theme.name}"]`;
}

export function buildCss(doc) {
  const { tokens } = resolveTokens(doc);
  const themes = getThemes(doc);
  const parts = [
    "/* uivars. Generated from tokens.json. Do not edit by hand. */",
    "/* Theme switcher: set data-theme=\"dark\" or data-brand=\"<name>\" on <html> or any element. */",
    "/* Inline runtime snippet lives in theme.js. Paste it in <head> to avoid a flash. */",
  ];
  for (const theme of themes) {
    const { tokens: themed } = applyTheme(tokens, theme);
    parts.push(cssBlock(themed, themeSelector(theme)));
  }
  return parts.join("\n\n") + "\n";
}

export function buildTailwindV4(doc) {
  const { tokens } = resolveTokens(doc);
  const themes = getThemes(doc);
  const lines = ["/* uivars for Tailwind v4. Import after @import \"tailwindcss\"; */", "@theme inline {"];
  const base = themes.find((t) => t.name === "light") || themes[0];
  const { tokens: themed } = applyTheme(tokens, base);
  for (const t of Object.values(themed).filter((x) => !x.error).sort((a, b) => a.name.localeCompare(b.name))) {
    // Tailwind v4 keys drop the group prefix: color.accent -> --color-accent,
    // spacing.md -> --spacing-md, font.family.sans -> --font-sans.
    let key = null;
    if (t.type === "color" && t.name.startsWith("color.")) key = `--color-${t.name.slice(6).replace(/\./g, "-")}`;
    else if (t.type === "dimension" && t.name.startsWith("spacing.")) key = `--spacing-${t.name.slice(8).replace(/\./g, "-")}`;
    else if (t.type === "dimension" && t.name.startsWith("radius.")) key = `--radius-${t.name.slice(7).replace(/\./g, "-")}`;
    else if (t.type === "fontFamily" && t.name.startsWith("font.family.")) key = `--font-${t.name.slice(12).replace(/\./g, "-")}`;
    if (!key) continue;
    lines.push(`  ${key}: var(${toCssVar(t.name)});`);
  }
  lines.push("}");
  lines.push("");
  lines.push("/* Dark theme values come from tokens.css [data-theme=\"dark\"]. No extra Tailwind config needed. */");
  return lines.join("\n") + "\n";
}

export function buildTailwindV3(doc) {
  const { tokens } = resolveTokens(doc);
  const colors = {}, spacing = {}, borderRadius = {}, fontFamily = {};
  for (const t of Object.values(tokens)) {
    if (t.error) continue;
    const parts = t.name.split(".");
    if (t.type === "color" && parts[0] === "color") colors[parts.slice(1).join("-")] = `var(${toCssVar(t.name)})`;
    if (t.type === "dimension" && parts[0] === "spacing") spacing[parts[1]] = `var(${toCssVar(t.name)})`;
    if (t.type === "dimension" && parts[0] === "radius") borderRadius[parts[1]] = `var(${toCssVar(t.name)})`;
    if (t.type === "fontFamily") fontFamily[parts.slice(1).join("-")] = `var(${toCssVar(t.name)})`;
  }
  return `// uivars Tailwind v3 preset. Use as: preset: [require('uivars/dist/tailwind-v3.cjs')]\nmodule.exports = {\n  theme: {\n    extend: {\n      colors: ${JSON.stringify(colors, null, 2)},\n      spacing: ${JSON.stringify(spacing, null, 2)},\n      borderRadius: ${JSON.stringify(borderRadius, null, 2)},\n      fontFamily: ${JSON.stringify(fontFamily, null, 2)},\n    },\n  },\n};\n`;
}

export function buildTs(doc) {
  const { tokens } = resolveTokens(doc);
  const lines = ["// uivars. Typed constants generated from tokens.json.", "export const tokens = {"];
  for (const t of Object.values(tokens).filter((x) => !x.error).sort((a, b) => a.name.localeCompare(b.name))) {
    lines.push(`  ${JSON.stringify(t.name)}: ${JSON.stringify(String(t.resolved))},`);
  }
  lines.push("} as const;");
  lines.push("");
  lines.push("export type TokenName = keyof typeof tokens;");
  lines.push("export function token(name: TokenName): string { return tokens[name]; }");
  lines.push("export function cssVar(name: TokenName): string { return `var(--${name.split(\".\").join(\"-\")})`; }");
  return lines.join("\n") + "\n";
}

export function buildTsDts() {
  return "// uivars type declarations.\nexport * from \"./tokens.js\";\n";
}

function swiftName(name) {
  return name.split(/[.-]/).map((p, i) => (i === 0 ? p : p[0].toUpperCase() + p.slice(1))).join("");
}

export function buildSwift(doc) {
  const { tokens } = resolveTokens(doc);
  const lines = ["// uivars. Generated from tokens.json.", "import SwiftUI", "", "public enum Tokens {"];
  for (const t of Object.values(tokens).filter((x) => x.type === "color" && !x.error).sort((a, b) => a.name.localeCompare(b.name))) {
    const hex = String(t.resolved).replace("#", "");
    if (!/^[0-9a-fA-F]{6}$/.test(hex)) continue;
    lines.push(`  public static let ${swiftName(t.name)} = Color(red: 0x${hex.slice(0, 2)} / 255, green: 0x${hex.slice(2, 4)} / 255, blue: 0x${hex.slice(4, 6)} / 255)`);
  }
  lines.push("}");
  return lines.join("\n") + "\n";
}

function ktName(name) {
  return name.split(/[.-]/).map((p, i) => (i === 0 ? p : p[0].toUpperCase() + p.slice(1))).join("");
}

export function buildKt(doc) {
  const { tokens } = resolveTokens(doc);
  const lines = ["// uivars. Generated from tokens.json.", "package com.uivars.tokens", "", "import androidx.compose.ui.graphics.Color", "", "object Tokens {"];
  for (const t of Object.values(tokens).filter((x) => x.type === "color" && !x.error).sort((a, b) => a.name.localeCompare(b.name))) {
    const hex = String(t.resolved).replace("#", "");
    if (!/^[0-9a-fA-F]{6}$/.test(hex)) continue;
    lines.push(`  val ${ktName(t.name)} = Color(0xFF${hex.toUpperCase()})`);
  }
  lines.push("}");
  return lines.join("\n") + "\n";
}

export function buildAndroidXml(doc) {
  const { tokens } = resolveTokens(doc);
  const lines = ['<?xml version="1.0" encoding="utf-8"?>', "<!-- uivars. Generated from tokens.json. -->", "<resources>"];
  for (const t of Object.values(tokens).filter((x) => x.type === "color" && !x.error).sort((a, b) => a.name.localeCompare(b.name))) {
    lines.push(`  <color name="${t.name.replace(/[.]/g, "_").replace(/-/g, "_")}">${t.resolved}</color>`);
  }
  lines.push("</resources>");
  return lines.join("\n") + "\n";
}

export function buildResolvedJson(doc) {
  const { tokens, errors } = resolveTokens(doc);
  const themes = getThemes(doc);
  const out = { $themes: themes.map((t) => t.name), errors, tokens: {} };
  for (const t of Object.values(tokens).sort((a, b) => a.name.localeCompare(b.name))) {
    out.tokens[t.name] = { $type: t.type, $value: t.resolved };
  }
  return JSON.stringify(out, null, 2) + "\n";
}

export function buildAll(doc, outDir) {
  mkdirSync(outDir, { recursive: true });
  const files = {
    "android-tokens.xml": buildAndroidXml(doc),
    "figma-variables.json": JSON.stringify(exportToFigma(doc), null, 2) + "\n",
    "tailwind-v3.cjs": buildTailwindV3(doc),
    "tailwind-v4.css": buildTailwindV4(doc),
    "theme.js": themeSnippet(),
    "tokens.css": buildCss(doc),
    "tokens.json": buildResolvedJson(doc),
    "tokens.kt": buildKt(doc),
    "tokens.swift": buildSwift(doc),
    "tokens.ts": buildTs(doc),
  };
  // figma export is a plain function, so every output above is sync.
  const written = [];
  for (const [name, content] of Object.entries(files)) {
    writeFileSync(join(outDir, name), content);
    written.push(join(outDir, name));
  }
  writeFileSync(join(outDir, "tokens.d.ts"), buildTsDts());
  written.push(join(outDir, "tokens.d.ts"));
  return written;
}
