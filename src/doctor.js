// Token doctor. Scans source files for drift: hardcoded colors and
// pixel values, primitive token use in components, unused tokens,
// deprecated tokens, broken aliases, and WCAG AA contrast per theme.
// Reports only. --fix never rewrites user code. That is deliberate:
// a tool that silently edits your components is a tool you stop trusting.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative } from "node:path";
import { applyTheme, getThemes, resolveTokens } from "./resolve.js";
import { contrastRatio } from "./color.js";

const SCAN_EXTS = new Set([".css", ".html", ".js", ".jsx", ".ts", ".tsx", ".vue"]);
const HEX_RE = /#[0-9a-fA-F]{3,8}\b/g;
// Only spacing and type properties count as hardcoded px. Hairline
// borders (1px) and layout widths like max-width are not spacing tokens.
const PX_RE = /\b(?:padding|margin|gap|font-size|inset|top|right|bottom|left)\s*:\s*"?(-?\d+(?:\.\d+)?)px/g;

export function collectFiles(dir) {
  const out = [];
  function walk(d) {
    let entries;
    try { entries = readdirSync(d); } catch { return; }
    for (const entry of entries) {
      if (entry === "node_modules" || entry === "dist" || entry === ".git") continue;
      const p = join(d, entry);
      const st = statSync(p);
      if (st.isDirectory()) walk(p);
      else if (SCAN_EXTS.has(extname(p))) out.push(p);
    }
  }
  walk(dir);
  return out;
}

export function doctor(doc, dir, { minScore = 80 } = {}) {
  const { errors, tokens } = resolveTokens(doc);
  const themes = getThemes(doc);
  const issues = [];
  const files = collectFiles(dir);
  const used = new Set();
  const tokenNames = Object.keys(tokens);
  const semanticNames = tokenNames.filter((n) => !n.startsWith("color.brand.") && !n.startsWith("color.neutral."));
  const primitiveNames = tokenNames.filter((n) => n.startsWith("color.brand.") || n.startsWith("color.neutral."));

  for (const file of files) {
    const text = readFileSync(file, "utf8");
    const rel = relative(dir, file);
    const lines = text.split("\n");
    lines.forEach((line, i) => {
      for (const m of line.matchAll(HEX_RE)) {
        issues.push({ file: rel, kind: "hardcoded-color", line: i + 1, message: `Hardcoded color ${m[0]}. Use a semantic token.` });
      }
      for (const m of line.matchAll(PX_RE)) {
        if (Number(m[1]) === 1) continue; // hairline border, not a spacing value
        issues.push({ file: rel, kind: "hardcoded-px", line: i + 1, message: `Hardcoded ${m[1]}px. Use a spacing token.` });
      }
    });
    for (const name of tokenNames) {
      if (text.includes(name) || text.includes(`--${name.replace(/\./g, "-")}`)) used.add(name);
    }
    for (const name of primitiveNames) {
      if (text.includes(name) || text.includes(`--${name.replace(/\./g, "-")}`)) {
        issues.push({ file: rel, kind: "primitive-use", line: 0, message: `Component uses primitive token ${name}. Use a semantic token.` });
      }
    }
  }

  for (const name of tokenNames) {
    if (!used.has(name) && !name.startsWith("color.brand.") && !name.startsWith("color.neutral.")) {
      issues.push({ file: "tokens.json", kind: "unused-token", line: 0, message: `Token ${name} is defined but never used in ${dir}.` });
    }
    if (tokens[name].deprecated) {
      issues.push({ file: "tokens.json", kind: "deprecated-token", line: 0, message: `Token ${name} is marked $deprecated.` });
    }
  }

  for (const err of errors) {
    issues.push({ file: "tokens.json", kind: "broken-alias", line: 0, message: `Token ${err.token}: ${err.message}` });
  }

  // WCAG AA for every fg/bg pair in every theme.
  const pairs = [
    ["color.fg", "color.bg"],
    ["color.fg-muted", "color.bg"],
    ["color.fg", "color.surface"],
    ["color.fg-muted", "color.surface"],
    ["color.accent-fg", "color.accent"],
  ];
  let aaFailures = 0;
  for (const theme of themes) {
    const { tokens: themed } = applyTheme(tokens, theme);
    for (const [fg, bg] of pairs) {
      const a = themed[fg]?.resolved, b = themed[bg]?.resolved;
      if (typeof a !== "string" || typeof b !== "string" || !a.startsWith("#") || !b.startsWith("#")) continue;
      const ratio = contrastRatio(a, b);
      if (ratio < 4.5) {
        aaFailures += 1;
        issues.push({ file: "tokens.json", kind: "contrast-aa", line: 0, message: `Theme ${theme.name}: ${fg} on ${bg} is ${ratio.toFixed(2)}:1, below WCAG AA 4.5:1.` });
      }
    }
  }

  const hardcoded = issues.filter((i) => i.kind === "hardcoded-color" || i.kind === "hardcoded-px").length;
  const primitive = issues.filter((i) => i.kind === "primitive-use").length;
  const unused = issues.filter((i) => i.kind === "unused-token").length;
  const broken = issues.filter((i) => i.kind === "broken-alias").length;
  let score = 100;
  score -= Math.min(40, hardcoded * 5);
  score -= Math.min(20, primitive * 5);
  score -= Math.min(10, unused);
  score -= Math.min(15, aaFailures * 5);
  score -= broken * 20;
  score = Math.max(0, score);
  const passed = score >= minScore && aaFailures === 0 && broken === 0;
  return {
    aaFailures,
    broken,
    filesScanned: files.length,
    issues,
    passed,
    score,
    summary: { hardcoded, primitive, unused },
    themes: themes.map((t) => t.name),
    tokens: tokenNames.length,
  };
}

export function formatDoctor(report, { json = false } = {}) {
  if (json) return JSON.stringify(report, null, 2) + "\n";
  const lines = [
    `Token Health Score: ${report.score}/100 ${report.passed ? "(pass)" : "(fail)"}`,
    `Files scanned: ${report.filesScanned}, tokens: ${report.tokens}, themes: ${report.themes.join(", ")}`,
    `Hardcoded values: ${report.summary.hardcoded}, primitive use: ${report.summary.primitive}, unused: ${report.summary.unused}, AA failures: ${report.aaFailures}, broken aliases: ${report.broken}`,
    "",
  ];
  if (!report.issues.length) lines.push("No issues found.");
  for (const issue of report.issues) {
    lines.push(`[${issue.kind}] ${issue.file}${issue.line ? `:${issue.line}` : ""} ${issue.message}`);
  }
  return lines.join("\n") + "\n";
}
