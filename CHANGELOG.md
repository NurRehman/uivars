## 0.1.2 - 2026-12-09

- Fix `--version` to read the version from package.json, so it no longer reports a stale 0.1.0 after a bump.

## 0.1.1 - 2026-12-09

- Marketing and search update. Expanded npm keywords to 20 terms, search friendly README, landing page in docs, llms.txt, and launch posts. No code changes.

# Changelog

All notable changes to uivars are listed here. The format is simple: version, date, and what changed.

## 0.1.0 - 2026-12-09

First release.

- DTCG 2025.10 native build, with light, dark, and brand-teal themes as first class. One `tokens.json` file, no config.
- One build, every platform: CSS variables, Tailwind v4 `@theme`, Tailwind v3 preset, TypeScript, Swift, Kotlin, Android XML, resolved JSON, and Figma Variables JSON.
- Token doctor in CI: hardcoded colors, primitive token use, unused and deprecated tokens, broken aliases, and WCAG AA contrast in every theme, with a 0 to 100 Token Health Score.
- Figma sync without Figma Enterprise: `figma-import` and `figma-export` round trip Figma Variables JSON, modes become themes.
- Agent-safe tokens: `agent` writes DESIGN.md, AGENTS.md, and llms.txt from the same source, with a closed token vocabulary.
- Zero dependencies, Node 18 or newer, 0KB runtime. The output is pure CSS variables.
