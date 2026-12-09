import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildAll, buildCss } from "../src/build.js";
import { contrastRatio, generateScale } from "../src/color.js";
import { doctor } from "../src/doctor.js";
import { diffTokens } from "../src/diff.js";
import { generateAgentFiles, validateFile } from "../src/agent.js";
import { exportToFigma, importFromFigma } from "../src/figma.js";
import { resolveTokens } from "../src/resolve.js";
import { seedTokens } from "../src/seed.js";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const example = JSON.parse(readFileSync(new URL("../tokens.json", import.meta.url), "utf8"));

test("resolver resolves aliases", () => {
  const { errors, tokens } = resolveTokens(example);
  assert.equal(errors.length, 0);
  assert.equal(tokens["color.accent"].resolved, "#2563eb");
  assert.equal(tokens["color.fg"].resolved, "#0f172a");
  assert.equal(tokens["color.surface"].resolved, "#f8fafc");
});

test("resolver detects cycles and broken refs", () => {
  const bad = {
    color: {
      a: { $type: "color", $value: "{color.b}" },
      b: { $type: "color", $value: "{color.a}" },
      c: { $type: "color", $value: "{color.missing}" },
    },
  };
  const { errors } = resolveTokens(bad);
  assert.equal(errors.length, 3);
  assert.ok(errors.some((e) => e.message.includes("cycle")));
  assert.ok(errors.some((e) => e.message.includes("Broken reference")));
});

test("contrast math: black on white is 21:1", () => {
  assert.equal(contrastRatio("#000000", "#ffffff"), 21);
  assert.ok(contrastRatio("#0f172a", "#ffffff") > 4.5);
  assert.ok(contrastRatio("#94a3b8", "#ffffff") < 4.5);
});

test("scale generation: 50 lightest, 950 darkest, 500 is the seed", () => {
  const scale = generateScale("#2563eb");
  assert.equal(scale[500], "#2563eb");
  const lum = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    return 0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255);
  };
  assert.ok(lum(scale[50]) > lum(scale[500]));
  assert.ok(lum(scale[950]) < lum(scale[500]));
  assert.equal(Object.keys(scale).length, 11);
});

test("build outputs contain light and dark variables", () => {
  const css = buildCss(example);
  assert.ok(css.includes(":root {"));
  assert.ok(css.includes('--color-accent: #2563eb;'));
  assert.ok(css.includes('[data-theme="dark"]'));
  assert.ok(css.includes('--color-bg: #0f172a;'));
  assert.ok(css.includes('[data-brand="brand-teal"]'));
  assert.ok(css.includes('--color-accent: #0f766e;'));
});

test("buildAll writes every expected file", () => {
  const dir = mkdtempSync(join(tmpdir(), "uivars-"));
  const written = buildAll(example, dir);
  const names = written.map((p) => p.split("/").pop()).sort();
  for (const expected of ["android-tokens.xml", "figma-variables.json", "tailwind-v3.cjs", "tailwind-v4.css", "theme.js", "tokens.css", "tokens.d.ts", "tokens.json", "tokens.kt", "tokens.swift", "tokens.ts"]) {
    assert.ok(names.includes(expected), `missing ${expected}`);
  }
  const ts = readFileSync(join(dir, "tokens.ts"), "utf8");
  assert.ok(ts.includes('"color.accent": "#2563eb"'));
  const v4 = readFileSync(join(dir, "tailwind-v4.css"), "utf8");
  assert.ok(v4.includes("@theme inline"));
  assert.ok(v4.includes("--color-accent: var(--color-accent);"));
  assert.ok(v4.includes("--spacing-md: var(--spacing-md);"));
  assert.ok(!v4.includes("--color-color-"));
  const swift = readFileSync(join(dir, "tokens.swift"), "utf8");
  assert.ok(swift.includes("public static let colorAccent"));
  assert.ok(swift.includes("public static let colorAccentFg"));
  assert.ok(!swift.includes("colorAccent-fg"));
  const kt = readFileSync(join(dir, "tokens.kt"), "utf8");
  assert.ok(kt.includes("val colorAccentFg"));
  const xml = readFileSync(join(dir, "android-tokens.xml"), "utf8");
  assert.ok(xml.includes('name="color_accent"'));
  assert.ok(xml.includes('name="color_accent_fg"'));
  assert.ok(ts.includes('name.split(".").join("-")'));
});

test("doctor flags the bad fixture and scores it down", () => {
  const dir = new URL("./fixtures", import.meta.url).pathname;
  const report = doctor(example, dir, { minScore: 80 });
  assert.ok(report.issues.some((i) => i.kind === "hardcoded-color"));
  assert.ok(report.issues.some((i) => i.kind === "primitive-use"));
  assert.ok(report.score < 80);
  assert.equal(report.passed, false);
});

test("doctor passes a clean directory", () => {
  const dir = mkdtempSync(join(tmpdir(), "uivars-clean-"));
  writeFileSync(join(dir, "button.tsx"), 'export function Button() { return <button style={{ color: "var(--color-accent)" }}>Go</button>; }\n');
  const report = doctor(example, dir, { minScore: 80 });
  assert.ok(!report.issues.some((i) => i.kind === "hardcoded-color"));
  assert.ok(report.score >= 80);
});

test("diff detects a breaking removal", () => {
  const v2 = JSON.parse(JSON.stringify(example));
  delete v2.color.accent;
  v2.color.success.$value = "#15803d";
  const result = diffTokens(example, v2);
  assert.ok(result.removed.includes("color.accent"));
  assert.ok(result.breaking.length > 0);
  assert.equal(result.semver, "major");
  assert.ok(result.changed.some((c) => c.token === "color.success"));
});

test("diff suggests minor for an addition", () => {
  const v2 = JSON.parse(JSON.stringify(example));
  v2.color.info = { $type: "color", $value: "#0284c7" };
  const result = diffTokens(example, v2);
  assert.equal(result.semver, "minor");
  assert.ok(result.added.includes("color.info"));
});

test("figma import preserves modes as themes", () => {
  const figma = {
    collections: [{ id: "c1", modes: [{ modeId: "light", name: "Light" }, { modeId: "dark", name: "Dark" }], name: "Core" }],
    variables: {
      "VariableID:1": {
        id: "VariableID:1",
        name: "color/accent",
        resolvedType: "COLOR",
        valuesByMode: { dark: { a: 1, b: 250 / 255, g: 136 / 255, r: 96 / 255 }, light: { a: 1, b: 235 / 255, g: 99 / 255, r: 37 / 255 } },
        variableCollectionId: "c1",
      },
    },
  };
  const { doc, warnings } = importFromFigma(figma);
  assert.equal(warnings.length, 0);
  assert.deepEqual(doc.$themes.map((t) => t.name), ["light", "dark"]);
  assert.equal(doc.color.accent.$value, "#2563eb");
  assert.equal(doc.$themes[1].overrides["color.accent"], "#6088fa");
});

test("figma export round trips themes to modes", () => {
  const out = exportToFigma(example);
  assert.equal(out.collections[0].modes.length, 3);
  const accent = out.variables["VariableID:color.accent"];
  assert.equal(accent.valuesByMode.light.r, 37 / 255);
  assert.equal(accent.valuesByMode.dark.b, 250 / 255);
});

test("agent files contain the closed vocabulary", () => {
  const files = generateAgentFiles(example);
  assert.ok(files["DESIGN.md"].includes("color.accent"));
  assert.ok(files["DESIGN.md"].includes("Never write a hardcoded hex"));
  assert.ok(files["AGENTS.md"].includes("color.fg"));
  assert.ok(files["llms.txt"].includes("color.bg"));
  assert.ok(files["DESIGN.md"].includes("### Primitive (palette only, never in components)"));
  const semanticSection = files["DESIGN.md"].split("### Semantic")[1].split("### Primitive")[0];
  assert.ok(!semanticSection.includes("color.brand.500"));
});

test("agent validator rejects invented colors", () => {
  const problems = validateFile(example, "const x = '#ff00aa';\nconst y = '#2563eb';\n");
  assert.equal(problems.length, 1);
  assert.equal(problems[0].value, "#ff00aa");
});

test("seed generates a starter doc from one hex", () => {
  const doc = seedTokens("#0d9488");
  assert.equal(doc.color.brand[500].$value, "#0d9488");
  assert.equal(doc.$themes.length, 2);
  const { errors } = resolveTokens(doc);
  assert.equal(errors.length, 0);
});

test("pro stub: --help has a Pro footer and pro prints price and links", () => {
  const bin = fileURLToPath(new URL("../bin/uivars.js", import.meta.url));
  const help = execFileSync("node", [bin, "--help"], { encoding: "utf8" });
  assert.ok(help.includes("Token Impact"));
  assert.ok(help.includes("Live Figma sync"));
  assert.ok(help.includes("https://github.com/NurRehman/uivars/blob/main/PRO.md"));
  const pro = execFileSync("node", [bin, "pro"], { encoding: "utf8" });
  assert.ok(pro.includes("$49 per developer"));
  assert.ok(pro.includes("$99 per team per year"));
  assert.ok(pro.includes("https://github.com/NurRehman/uivars/blob/main/PRICING.md"));
  const version = execFileSync("node", [bin, "--version"], { encoding: "utf8" });
  const expected = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).version;
  assert.equal(version.trim(), expected);
  assert.ok(!version.includes("Pro:"));
});
