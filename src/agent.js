// Agent files. AI coding agents invent colors when they cannot see the
// token list. These files give the agent the exact closed vocabulary,
// the do and do-not rules, and a validator that rejects invented colors.

import { resolveTokens } from "./resolve.js";

export function semanticVocabulary(doc) {
  const { tokens } = resolveTokens(doc);
  return Object.values(tokens)
    .filter((t) => !t.name.startsWith("color.brand.") && !t.name.startsWith("color.neutral."))
    .map((t) => t.name)
    .sort();
}

export function primitiveVocabulary(doc) {
  const { tokens } = resolveTokens(doc);
  return Object.values(tokens)
    .filter((t) => t.name.startsWith("color.brand.") || t.name.startsWith("color.neutral."))
    .map((t) => t.name)
    .sort();
}

export function generateAgentFiles(doc) {
  const { tokens } = resolveTokens(doc);
  const semantic = semanticVocabulary(doc);
  const primitives = primitiveVocabulary(doc);
  const colorLines = Object.values(tokens)
    .filter((t) => t.type === "color" && !t.name.startsWith("color.brand.") && !t.name.startsWith("color.neutral."))
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((t) => `- ${t.name}: ${t.resolved}`);
  const rules = [
    "Use semantic tokens only. Never use a primitive token (color.brand.*, color.neutral.*) directly in a component.",
    "Never write a hardcoded hex, rgb, or hsl color in code. If no token fits, stop and ask for one.",
    "Never invent a new color, spacing, radius, or font size. The list below is closed.",
    "Dark mode comes from the theme. Never add a dark mode override in a component.",
    "Use CSS variables, for example var(--color-accent), or the generated tokens.ts constants.",
    "If a value you need is missing, say which token is missing instead of guessing one.",
  ];
  const designMd = [
    "# Design tokens",
    "",
    "Source of truth: tokens.json in this repo. It is DTCG 2025.10. Build it with `npx uivars build`.",
    "",
    "## Closed vocabulary",
    "",
    "These are the only tokens an agent may use. Anything else is invented and wrong.",
    "",
    "### Semantic (use these in components)",
    "",
    ...semantic.map((n) => `- ${n}`),
    "",
    "### Primitive (palette only, never in components)",
    "",
    ...primitives.map((n) => `- ${n}`),
    "",
    "## Colors with values",
    "",
    ...colorLines,
    "",
    "## Rules",
    "",
    ...rules.map((r) => `- ${r}`),
    "",
  ].join("\n");
  const agentsMd = [
    "# Agent instructions: design tokens",
    "",
    "This repo uses uivars. The token list in DESIGN.md is closed.",
    "",
    ...rules.map((r) => `- ${r}`),
    "",
    "Semantic tokens:",
    "",
    ...semantic.map((n) => `- ${n}`),
    "",
  ].join("\n");
  const llmsTxt = [
    "# uivars",
    "",
    "> UI design tokens. Semantic tokens only in components. No hardcoded colors.",
    "",
    "## Tokens",
    "",
    ...semantic.map((n) => `- ${n}`),
    "",
    "## Rules",
    "",
    ...rules.map((r) => `- ${r}`),
    "",
  ].join("\n");
  return { "AGENTS.md": agentsMd, "DESIGN.md": designMd, "llms.txt": llmsTxt };
}

// Reject invented colors in a file. Returns the offending lines.
export function validateFile(doc, text) {
  const { tokens } = resolveTokens(doc);
  const allowedHex = new Set(
    Object.values(tokens).filter((t) => t.type === "color").map((t) => String(t.resolved).toLowerCase())
  );
  const problems = [];
  const hexRe = /#[0-9a-fA-F]{3,8}\b/g;
  const lines = String(text).split("\n");
  lines.forEach((line, i) => {
    for (const match of line.matchAll(hexRe)) {
      if (!allowedHex.has(match[0].toLowerCase())) {
        problems.push({ line: i + 1, text: line.trim(), value: match[0] });
      }
    }
  });
  return problems;
}
