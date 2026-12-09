# uivars - UI design tokens for UI and UX devs

[![npm version](https://img.shields.io/npm/v/uivars.svg)](https://www.npmjs.com/package/uivars)
[![license](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/NurRehman/uivars/blob/main/LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/NurRehman/uivars.svg)](https://github.com/NurRehman/uivars)

What is uivars? It is a small command line tool that turns one `tokens.json` file into the design tokens your whole product uses: CSS variables, Tailwind v4 themes, TypeScript, Swift, Kotlin, Android XML, and Figma Variables. No config file, no account, no Figma Enterprise plan, no drift.

For UI and UX devs building design systems. One `tokens.json` becomes the CSS variables, themes, and platform files your whole team uses, so Figma and code stop drifting apart.

```bash
npx uivars init
npx uivars build
```

That is the whole setup. You get CSS variables with light, dark, and brand themes, Tailwind v4 and v3 output, TypeScript, Swift, Kotlin, Android XML, and a Figma Variables file, all from one `tokens.json`. It is DTCG 2025.10 native, so the format is an open standard, not a vendor format.

Runtime cost: 0KB. The output is pure CSS variables. The build tool has zero dependencies and needs Node 18 or newer.

## Why another library

Design tokens are not a new idea. What is broken is the pipeline around them. Most teams have tokens in Figma, tokens in code, and no honest link between the two. The link is a person copying hex codes by hand, or a SaaS product that owns the source of truth and charges rent for it.

The numbers say the same thing. Zeroheight surveyed 147 practitioners in 2026 and found token adoption at 84 percent, but only 40 percent had any automated pipeline at all. Only 11 percent sync code back to design. About 5 percent sync both ways. The other 60 percent have no pipeline. They have a Figma file and a codebase that quietly drift apart.

Then the hosted tools started dying. Backlight shut down on 1 June 2025. Specify shut down on 15 November 2024. When a hosted token platform closes, the pipeline goes with it. Your tokens should live in git, in your repo, in a format any tool can read. That format is DTCG, the W3C Design Tokens Community Group format, stable since 28 October 2025.

Zeroheight is a docs product. It displays tokens and charges $49 per editor per month. It does not compile them. Tokens Studio is a Figma plugin that needs manual export steps and, for real sync, a paid tier. Style Dictionary is the workhorse, but it is a build framework that expects you to write config, plugins, and transforms, and it still does not fully support DTCG Resolver themes (issue 1590). design.dev is a browser-only generator with no CLI, no npm package, and no sync. DeveloperUX.com is a blog, not a product.

uivars exists to close that gap. One file in git. One command to build every platform. One command to check for drift in CI. No account, no subscription, no Figma Enterprise plan, no config file.

## The problem, in short

1. Tokens live in two places, Figma and code, and nobody owns the link.
2. Dark mode is a component-by-component rewrite instead of a theme flip.
3. Tailwind v4 changed how themes work (`@theme`), and most token tools still target v3 config.
4. AI coding agents invent colors because they cannot see your token list.
5. Nobody knows when a token change breaks a consumer, because there is no diff and no semver story.
6. Hosted token SaaS dies, and the pipeline dies with it.

## Top 5 features

### 1. DTCG 2025.10 native, themes first class

`tokens.json` follows the W3C DTCG format with `$value`, `$type`, and aliases like `{color.brand.500}`. Themes are not an afterthought. Light, dark, and extra brand themes are declared in `$themes` as overrides on semantic tokens, and every output format carries them. Dark mode is `data-theme="dark"` on `<html>`. Nothing in your components changes.

Why it exists: DTCG went stable in October 2025, but the most used builder still does not fully support its Resolver themes. If the standard is stable and the tools lag, the fix is a tool built on the standard from day one.

### 2. One build, every platform

`uivars build` emits CSS variables, Tailwind v4 `@theme`, a Tailwind v3 preset, TypeScript constants with types, Swift, Kotlin, Android XML, a resolved JSON, and a Figma Variables file. One source, one command, no per-platform config.

Why it exists: multi-brand, multi-platform teams keep a separate token file per platform, and each copy drifts. A single build from a single source makes drift a build error instead of a slow leak.

### 3. Token doctor in CI

`uivars doctor` scans your source for hardcoded hex colors and pixel values, components reading primitive tokens instead of semantic ones, unused tokens, deprecated tokens, broken aliases, and WCAG AA contrast for every text and background pair in every theme. It prints a 0 to 100 Token Health Score and exits non-zero when the score drops below 80, when any AA check fails, or when an alias is broken. Put it in CI and drift stops being invisible.

Why it exists: 60 percent of teams have no automated token pipeline at all. A check that runs in CI is the cheapest pipeline there is, and a score gives a team a number to improve instead of a feeling.

### 4. Figma sync without Figma Enterprise

`uivars figma-import` reads a Figma Variables JSON export. Collections become token groups, modes become themes, aliases stay aliases. `uivars figma-export` writes the same format back, so the round trip works with a free Figma account. Lossy values, like AUTO line height, are flagged in warnings instead of silently dropped.

Why it exists: real two-way sync is the rarest thing in the survey, about 5 percent, and the usual price is an Enterprise plan or a paid plugin tier. A JSON export is free. The sync should be too.

### 5. Agent-safe tokens

`uivars agent` writes `DESIGN.md`, `AGENTS.md`, and `llms.txt` from the same `tokens.json`. They list the closed vocabulary of tokens, the do and do-not rules, and the exact color values. An AI agent that can read the list cannot invent `#ff00aa` and call it the brand color. `validateFile` in the API rejects invented colors in a given file.

Why it exists: AI agents now write a large share of UI code, and they guess colors when the token list is not in their context. The fix is to put the list where agents already look.

## Install

```bash
npm install uivars
```

Requires Node 18 or newer. Zero dependencies.

Install it from npm with `npm install uivars`. The package page is https://www.npmjs.com/package/uivars.

## Quick start

```bash
npx uivars init        # writes tokens.json, never overwrites
npx uivars build       # writes dist/
```

Use it in a page:

```html
<link rel="stylesheet" href="dist/tokens.css">
<script src="dist/theme.js"></script>
```

```css
.card {
  background: var(--color-surface);
  color: var(--color-fg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--spacing-md);
}
```

Switch themes with one attribute:

```html
<html data-theme="dark">
```

Or per section, with no reload:

```html
<section data-brand="brand-teal">...</section>
```

The `theme.js` snippet sets the theme before first paint from `localStorage`, then `prefers-color-scheme`, then `prefers-contrast`. It also exposes `window.setUivarsTheme()` and `window.setUivarsBrand()`.

## Commands

| Command | What it does |
| --- | --- |
| `uivars init [tokens.json]` | Writes a starter tokens.json. Never overwrites. |
| `uivars build [tokens.json] --out dist` | Builds all outputs. Default output is `./dist`. |
| `uivars seed --color #2563eb [--out tokens.json]` | Generates a starter tokens.json from one brand color, with a full 50 to 950 scale. |
| `uivars doctor [dir] [--json] [--min-score 80]` | Scans for drift, contrast failures, and broken aliases. Exits non-zero on failure. |
| `uivars agent [--out .]` | Writes DESIGN.md, AGENTS.md, and llms.txt from tokens.json. |
| `uivars diff old.json new.json` | Added, removed, changed, renamed, breaking changes, and a semver suggestion. |
| `uivars figma-import figma.json [--out tokens.json]` | Figma Variables export to DTCG. Modes become themes. |
| `uivars figma-export tokens.json [--out figma-variables.json]` | DTCG to Figma Variables JSON. Themes become modes. |

`uivars doctor --fix` does not exist on purpose. A tool that silently rewrites your components is a tool you stop trusting. Doctor reports. You decide.

## Outputs

`uivars build` writes these to `dist/`:

| File | For |
| --- | --- |
| `tokens.css` | Any site. `:root` plus `[data-theme="dark"]` plus `[data-brand="..."]`. |
| `tailwind-v4.css` | Tailwind v4. `@theme inline` wired to the CSS variables. |
| `tailwind-v3.cjs` | Tailwind v3 preset. |
| `tokens.ts` / `tokens.d.ts` | TypeScript constants, typed, with `token()` and `cssVar()` helpers. |
| `tokens.swift` | SwiftUI colors. |
| `tokens.kt` | Jetpack Compose colors. |
| `tokens.xml` (android-tokens.xml) | Android resources. |
| `tokens.json` | Resolved tokens, aliases flattened, for any consumer. |
| `figma-variables.json` | Import into Figma Variables. |
| `theme.js` | Theme runtime snippet. Paste in `<head>` to avoid a flash. |

## Comparison

|  | uivars | Zeroheight | Style Dictionary | Tokens Studio | Backlight | design.dev |
| --- | --- | --- | --- | --- | --- | --- |
| Source lives in git | Yes | No, hosted docs | Yes | In Figma | No, hosted | No, browser only |
| Compiles tokens to code | Yes | No, displays only | Yes | Export steps | Yes | CSS only |
| DTCG 2025.10 native | Yes | Partial | Partial, themes incomplete | Yes | Partial | No |
| Themes first class | Yes | Display only | Issue 1590 open | Yes | Yes | No |
| Tailwind v4 `@theme` | Yes | No | Config needed | No | No | No |
| Figma sync, free tier | Yes, JSON round trip | Manual, one way | Via plugins | Paid tier for sync | N/A | No |
| Drift check in CI | Yes, `doctor` | No | No | No | No | No |
| Agent files (DESIGN.md, llms.txt) | Yes | No | No | No | No | No |
| Price | Free, MIT | $49/editor/mo | Free, MIT | Free tier, paid sync | Shut down 2025 | Free, browser only |
| Dependencies | 0 | N/A | Several | N/A | N/A | N/A |

Backlight shut down 1 June 2025. Specify shut down 15 November 2024. Hosted token tools can close. A git-native format cannot.

## Pro

Pro is a separate paid add-on for teams. $49 per developer, one
time, or $99 per team per year.

- Token Impact: compare two token files and scan your source, so
  you know what a token change breaks before you ship it.
- Live Figma sync: pull Figma Variables into tokens.json with
  the Figma API, push tokens back, watch Figma for changes, and
  build every brand from one base file plus one override per brand.

See [PRO.md](PRO.md) and [PRICING.md](PRICING.md), or run
`uivars pro`. The free features above stay free and MIT.

## Supported stacks

- Plain HTML and CSS: `tokens.css` plus `theme.js`. See `examples/vanilla`.
- React: CSS variables or `tokens.ts`. See `examples/react`.
- Vue: CSS variables. See `examples/vue`.
- Angular: CSS variables in component styles. See `examples/angular`.
- Tailwind v4: `tailwind-v4.css` with `@theme inline`. Tailwind v3: the `tailwind-v3.cjs` preset.
- iOS: `tokens.swift`. Android: `tokens.kt` and `android-tokens.xml`.
- Figma: `figma-variables.json` import, or `figma-import` from a Variables export.

## Token naming

Two layers. Primitives are the raw palette: `color.brand.500`, `color.neutral.200`. Components never use them. Semantic tokens are the roles: `color.bg`, `color.surface`, `color.fg`, `color.fg-muted`, `color.accent`, `color.border`, `color.success`, `color.warning`, `color.danger`. Components use only semantic tokens. That split is what makes dark mode and multi-brand work: the primitive stays the same, the semantic mapping changes per theme.

## API

```js
import { loadTokens, resolveTokens, buildAll, doctor, diffTokens, generateAgentFiles, importFromFigma, seedTokens } from "uivars";

const doc = loadTokens(JSON.parse(await fs.readFile("tokens.json", "utf8")));
const { tokens, errors } = resolveTokens(doc);
buildAll(doc, "dist");
const report = doctor(doc, "src");
```

## FAQ

**Do I need a Figma plan?** No. Figma sync uses the Variables JSON export, which is free. No Enterprise plan, no paid plugin tier.

**Does it work with Tailwind v4?** Yes. `tailwind-v4.css` uses `@theme inline` and reads the same CSS variables as everything else, so dark mode needs no extra config.

**How is dark mode done?** Semantic tokens change per theme. Set `data-theme="dark"` on `<html>` or any element. Components never branch on theme.

**What if my team already uses Style Dictionary?** Keep it. uivars reads and writes the same DTCG format, so the two can share `tokens.json`. Use this one when you want zero config, themes that work, and a doctor check in CI.

**What does the doctor do about false positives?** It reports, it never rewrites. If a hardcoded value is deliberate, say so in a comment and fix the report by using the token, or accept the score hit. A score is a signal, not a gate you must game.

**Is there a hosted dashboard?** No, and that is the point. The repo is the dashboard. `uivars doctor` is the check. Hosted token SaaS has shut down twice in two years.

**Design tokens for Tailwind v4, how do I set them up?** Put your tokens in `tokens.json`, run `uivars build`, and use the `tailwind-v4.css` output. It wires your semantic tokens into Tailwind v4 `@theme inline`, so `bg-accent` and `text-fg` work and dark mode needs no extra config. See the Tailwind v4 section above and `examples/` for React, Vue, and Angular.

**How to sync Figma Variables to code without Enterprise?** Export Variables JSON from Figma, run `uivars figma-import figma.json`, and commit the resulting `tokens.json`. Modes become themes, collections become token groups, and aliases stay aliases. Run `uivars figma-export` to send changes back. No Enterprise plan, no paid plugin tier, no API key.

**How to check design token drift in CI?** Run `uivars doctor src` in CI. It scans for hardcoded hex colors and pixel values, components reading primitive tokens, unused and deprecated tokens, broken aliases, and WCAG AA contrast failures in every theme. It prints a 0 to 100 Token Health Score and exits non-zero below 80. Add it to your CI job and drift becomes a failing build, not a quiet leak.

**How to do dark mode with CSS variables?** Use semantic tokens, not raw colors, in your components. uivars writes `:root` for light and `[data-theme="dark"]` for dark in `tokens.css`. Set `data-theme="dark"` on `<html>` and the page re-skins. Add the `theme.js` snippet in `<head>` to set the theme before first paint, so there is no flash. Per section theming works the same way with `data-brand`.

**DTCG tokens to Swift and Kotlin, how does that work?** Run `uivars build` once. It writes `tokens.swift` for SwiftUI, `tokens.kt` for Jetpack Compose, and `android-tokens.xml` for Android resources, from the same `tokens.json` as the CSS and Tailwind output. One source, one command, no per-platform token file.

## License

MIT. Copyright 2026 Nadeem Ur-Rehman.
