#!/usr/bin/env node
// uivars CLI. Zero dependencies, Node 18+.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { buildAll } from "../src/build.js";
import { doctor, formatDoctor } from "../src/doctor.js";
import { diffTokens, formatDiff } from "../src/diff.js";
import { generateAgentFiles } from "../src/agent.js";
import { exportToFigma, importFromFigma } from "../src/figma.js";
import { loadTokens } from "../src/resolve.js";
import { seedTokens } from "../src/seed.js";

let VERSION = "0.1.0";
try {
  VERSION = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).version;
} catch {
  // Keep the fallback above if package.json cannot be read.
}

const HELP = `uivars ${VERSION}
UI design tokens in one command. No config, no Figma Enterprise, no drift.

Usage:
  uivars init [tokens.json]                 Write a starter tokens.json if missing. Never overwrites.
  uivars build [tokens.json] --out dist     Build CSS, Tailwind v4/v3, TS, Swift, Kotlin, Android XML, Figma JSON.
  uivars seed --color #2563eb [--out tokens.json]
                                            Generate a starter tokens.json from one brand color.
  uivars doctor [dir] [--json] [--min-score 80]
                                            Scan for hardcoded values, primitive use, unused tokens, WCAG AA.
  uivars agent [--out .]                    Write DESIGN.md, AGENTS.md, llms.txt from tokens.json.
  uivars diff old.json new.json             Added, removed, changed, breaking changes, semver suggestion.
  uivars figma-import figma.json [--out tokens.json]
                                            Figma Variables export to DTCG. Modes become themes.
  uivars figma-export tokens.json [--out figma-variables.json]
                                            DTCG to Figma Variables JSON. Themes become modes.
  uivars --help | --version
  uivars pro                                About uivars Pro, the paid add-on.

Pro:
  Token Impact shows what a token change breaks before you ship it.
  Live Figma sync keeps Figma and code in step, with a multi-brand workspace.
  See PRO.md: https://github.com/NurRehman/uivars/blob/main/PRO.md
  Pricing: https://github.com/NurRehman/uivars/blob/main/PRICING.md
  Run: uivars pro
`;

function flag(args, name, fallback = null) {
  const i = args.indexOf(name);
  if (i === -1) return fallback;
  return args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : true;
}

function positional(args) {
  return args.filter((a) => !a.startsWith("--"));
}

function readJson(path) {
  return loadTokens(readFileSync(path, "utf8"));
}

function fail(message) {
  console.error(`Error: ${message}`);
  process.exit(1);
}

const PRO_HINT = "Pro: uivars impact shows what a token change breaks, and live Figma sync keeps Figma and code in step. See uivars pro";

// One short Pro hint after a successful free command. Doctor in
// --json mode prints it to stderr so stdout stays pure JSON.
// --version prints no hint at all.
function proHint(toStderr = false) {
  if (toStderr) console.error(PRO_HINT);
  else console.log(PRO_HINT);
}

async function main() {
  const args = process.argv.slice(2);
  const cmd = args[0];
  if (!cmd || cmd === "--help" || cmd === "-h" || cmd === "help") {
    console.log(HELP);
    return;
  }
  if (cmd === "--version" || cmd === "-v") {
    console.log(VERSION);
    return;
  }

  if (cmd === "pro") {
    console.log(`uivars Pro is a separate paid add-on for teams.
Price: $49 per developer, one time, or $99 per team per year.

Token Impact: compare two token files and scan your source for
real use, so you know what a token change breaks before you ship it.

Live Figma sync: pull Figma Variables into tokens.json with the
Figma API, push tokens back, watch Figma for changes, and build
every brand from one base file plus one override file per brand.

See PRO.md: https://github.com/NurRehman/uivars/blob/main/PRO.md
Pricing: https://github.com/NurRehman/uivars/blob/main/PRICING.md`);
    return;
  }

  if (cmd === "init") {
    const out = resolve(positional(args.slice(1))[0] || "tokens.json");
    if (existsSync(out)) fail(`${out} already exists. init never overwrites.`);
    writeFileSync(out, JSON.stringify(seedTokens("#2563eb"), null, 2) + "\n");
    console.log(`Wrote ${out}`);
    proHint();
    return;
  }

  if (cmd === "build") {
    const input = resolve(positional(args.slice(1))[0] || "tokens.json");
    const out = resolve(flag(args, "--out", "dist"));
    if (!existsSync(input)) fail(`No tokens file at ${input}. Run: uivars init`);
    const doc = readJson(input);
    const written = buildAll(doc, out);
    for (const f of written) console.log(`Wrote ${f}`);
    proHint();
    return;
  }

  if (cmd === "seed") {
    const color = flag(args, "--color");
    const out = resolve(flag(args, "--out", "tokens.json"));
    if (!color || !/^#[0-9a-fA-F]{6}$/.test(color)) fail("seed needs --color #rrggbb, for example --color #2563eb");
    if (existsSync(out) && !args.includes("--force")) fail(`${out} already exists. Use --force to overwrite.`);
    writeFileSync(out, JSON.stringify(seedTokens(color), null, 2) + "\n");
    console.log(`Wrote ${out} from ${color}`);
    proHint();
    return;
  }

  if (cmd === "doctor") {
    const dir = resolve(positional(args.slice(1))[0] || "src");
    const input = resolve(flag(args, "--tokens", "tokens.json"));
    const minScore = Number(flag(args, "--min-score", "80"));
    if (!existsSync(input)) fail(`No tokens file at ${input}. Run: uivars init`);
    const doc = readJson(input);
    const report = doctor(doc, dir, { minScore });
    console.log(formatDoctor(report, { json: args.includes("--json") }));
    if (!report.passed) process.exit(1);
    proHint(args.includes("--json"));
    return;
  }

  if (cmd === "agent") {
    const input = resolve(flag(args, "--tokens", "tokens.json"));
    const out = resolve(flag(args, "--out", "."));
    if (!existsSync(input)) fail(`No tokens file at ${input}. Run: uivars init`);
    const doc = readJson(input);
    mkdirSync(out, { recursive: true });
    const files = generateAgentFiles(doc);
    for (const [name, content] of Object.entries(files)) {
      writeFileSync(join(out, name), content);
      console.log(`Wrote ${join(out, name)}`);
    }
    proHint();
    return;
  }

  if (cmd === "diff") {
    const [oldPath, newPath] = positional(args.slice(1));
    if (!oldPath || !newPath) fail("diff needs two files: uivars diff old.json new.json");
    const result = diffTokens(readJson(resolve(oldPath)), readJson(resolve(newPath)));
    console.log(formatDiff(result));
    proHint();
    return;
  }

  if (cmd === "figma-import") {
    const input = resolve(positional(args.slice(1))[0]);
    const out = resolve(flag(args, "--out", "tokens.json"));
    if (!input) fail("figma-import needs a Figma Variables JSON file");
    const figma = JSON.parse(readFileSync(input, "utf8"));
    const { doc, warnings } = importFromFigma(figma);
    for (const w of warnings) console.error(`Warning: ${w}`);
    if (existsSync(out) && !args.includes("--force")) fail(`${out} already exists. Use --force to overwrite.`);
    writeFileSync(out, JSON.stringify(doc, null, 2) + "\n");
    console.log(`Wrote ${out}`);
    proHint();
    return;
  }

  if (cmd === "figma-export") {
    const input = resolve(positional(args.slice(1))[0] || "tokens.json");
    const out = resolve(flag(args, "--out", "figma-variables.json"));
    if (!existsSync(input)) fail(`No tokens file at ${input}. Run: uivars init`);
    const doc = readJson(input);
    writeFileSync(out, JSON.stringify(exportToFigma(doc), null, 2) + "\n");
    console.log(`Wrote ${out}`);
    proHint();
    return;
  }

  console.error(`Unknown command: ${cmd}\n${HELP}`);
  process.exit(1);
}

main().catch((err) => {
  console.error(`Error: ${err.message}`);
  process.exit(1);
});
