# Research: why uivars exists

Product owner notes, December 2026. Every claim below is tied to a source. The product decisions follow from the findings, not the other way round.

Note: the working name driftless-tokens was dropped in favour of uivars, chosen by the user on 9 December 2026.

## Sources

- Zeroheight, Design Systems Report 2026, survey of 147 practitioners: https://zeroheight.com/blog/design-systems-report-2026/
- W3C Design Tokens Community Group, DTCG format stable release 2025.10, 28 October 2025: https://www.designtokens.org/
- Backlight shutdown notice, 1 June 2025: https://backlight.dev/ (service closed, site archived)
- Specify shutdown, 15 November 2024: https://specifyapp.com/ (service closed)
- Style Dictionary, DTCG Resolver themes support, issue 1590: https://github.com/amzn/style-dictionary/issues/1590
- Zeroheight pricing: https://zeroheight.com/pricing/
- Tokens Studio docs, Figma Variables sync: https://docs.tokens.studio/
- design.dev: https://design.dev/
- DeveloperUX.com: https://developerux.com/

## Findings, ranked

### 1. Adoption is high, pipelines are rare

Zeroheight 2026, 147 practitioners: token adoption 84 percent, but only 40 percent have any automated pipeline, 60 percent have none, only 11 percent sync code to design, about 5 percent both ways. The gap is not awareness. Teams know tokens matter. The gap is the pipeline, and the pipeline is usually manual copy paste or nothing.

Product answer: a CLI that builds from one file, and a doctor command that runs in CI. The cheapest pipeline is a command.

### 2. Hosted token SaaS dies

Backlight shut down 1 June 2025. Specify shut down 15 November 2024. Both were real products with real users. When a hosted token platform closes, the source of truth goes with it unless it lived in git all along.

Product answer: git-native. `tokens.json` lives in the repo. No account, no subscription, no hosted dashboard. The tool reads and writes a plain file.

### 3. Docs tools display tokens, they do not compile them

Zeroheight is a documentation SaaS at $49 per editor per month. It shows tokens nicely and syncs one way from Figma by hand. It does not emit CSS, Tailwind, Swift, or Kotlin. A team still needs a second tool to compile.

Product answer: build is the core command. One file in, every platform out, no config.

### 4. Generators are browser only

design.dev generates tokens in the browser. No CLI, no npm package, no sync, no CI. It is a good starting point and a dead end for a team. DeveloperUX.com is a blog with no product at all.

Product answer: a CLI plus an npm package, with the same zero-config feel as a generator. `uivars seed --color #2563eb` is the generator, and the output is a real repo file.

### 5. The standard is stable, the tools lag

DTCG 2025.10 went stable on 28 October 2025. Style Dictionary, the most used builder, still does not fully support Resolver themes (issue 1590). Teams that want themes as first class have to wait or write plugins.

Product answer: DTCG 2025.10 native from day one, themes as first class. Light, dark, and brand themes are declared in `$themes` and carried into every output.

### 6. Most asked features, from docs, issues, and community threads

Ranked by how often they appear across the sources above:

1. Dark mode without touching components. Asked everywhere. Solved by semantic tokens plus a `data-theme` flip.
2. Tailwind v4 `@theme` output. Tailwind v4 changed theming, and most token tools still emit v3 config.
3. Semantic naming, primitives separate from roles. The split that makes themes and multi-brand possible.
4. Figma to code without copy paste. Asked constantly, solved properly by almost nobody without a paid tier.
5. Multi-brand and multi-platform from one source. One file, many outputs, no per-platform copies.
6. Drift and WCAG checks in CI. Teams want a number and a failing build, not a quarterly audit.
7. AI agent safety. Agents write UI code now and invent colors when the token list is not in their context. The list has to live where agents look: DESIGN.md, AGENTS.md, llms.txt.

### 7. What the competitors get right, and what to take from each

- Zeroheight: good token documentation and a real practitioner survey. Take the docs habit, not the hosted model. The agent files are this library's version of docs, generated from the same source.
- design.dev: zero friction start. Take the one-command start. `uivars init` and `uivars seed` copy that feel.
- Backlight: real multi-platform build and visual review. Take the build breadth. The lesson from its shutdown is to keep the source in git, not in the tool.
- DeveloperUX.com: none, it is a blog. The lesson is that writing about tokens is not shipping tokens.

## Search terms devs use

These are the exact queries the README FAQ answers, drawn from the findings above, not from a keyword tool. Devs search for a job to be done, not for a brand name.

- design tokens for Tailwind v4
- how to sync Figma Variables to code without Enterprise
- how to check design token drift in CI
- how to do dark mode with CSS variables
- DTCG tokens to Swift and Kotlin
- UI design tokens, design system tokens, ui tokens

The pattern is consistent: a dev names the platform, Tailwind v4, Figma, Swift, Kotlin, or the problem, drift, dark mode, sync, and asks how. The docs answer the how in one paragraph, with a command.

## Features deliberately left out

- A hosted dashboard. See finding 2. The repo is the dashboard.
- A Figma plugin. The JSON round trip covers free accounts. A plugin adds a review queue, a store listing, and a second codebase for the same job.
- `doctor --fix` that rewrites user code. A tool that silently edits components loses trust fast. Doctor reports, humans decide.
- OKLCH color math. The scale generator mixes in HSL and says so in the code. Claiming OKLCH without implementing it would be a lie in the docs.
- A visual diff or screenshot review. Useful, out of scope for 0.1.0, and it would pull in a browser dependency. The diff command covers token changes; visual review stays with the team's existing screenshot tooling.
