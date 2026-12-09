# Launch posts for uivars

Ready to copy. Keep the voice human. Do not add emojis, hashtags on LinkedIn beyond the ones listed, or claims that are not in the README.

## LinkedIn

I got tired of the same design token story. Tokens in Figma, tokens in code, and a person in the middle copying hex codes by hand. Or a hosted tool that owns the source of truth and charges rent for it. Two of those tools shut down in the last two years.

So I built uivars. It is a small CLI, not a platform.

One tokens.json file in git. One command builds CSS variables, Tailwind v4 themes, TypeScript, Swift, Kotlin, Android XML, and Figma Variables. A second command, uivars doctor, checks for drift, broken aliases, and WCAG contrast failures in CI and gives you a 0 to 100 score. A third command writes DESIGN.md and llms.txt so AI coding agents stop inventing colors.

It is DTCG 2025.10 native, zero dependencies, and free under MIT. Install it with `npm install uivars`, the code is live on GitHub now.

https://github.com/NurRehman/uivars

If your tokens live in two places and nobody owns the link between them, this is for you. Tell me what breaks first. I would rather hear it now than in a polite comment next month.

#DesignTokens #DesignSystems #Frontend #TailwindCSS #Figma

## X

Built uivars: one tokens.json becomes CSS, Tailwind v4, TS, Swift, Kotlin, and Figma Variables. Plus a doctor command that scores token drift in CI. Free, zero deps, DTCG native. https://github.com/NurRehman/uivars

## Reddit r/Frontend

Title: I built a small CLI for design tokens, one file in, every platform out, with a drift check in CI

Post:

I kept hitting the same problem on design system work. Tokens in Figma, tokens in code, and no honest link between them. The link was manual copy paste, or a hosted tool. Two hosted token tools shut down in the last two years, so I wanted the source in git, in a standard format.

uivars is what I built. It is a zero dependency CLI, Node 18 plus, MIT licensed.

What it does:
- Reads one tokens.json in W3C DTCG 2025.10 format, with light, dark, and brand themes.
- Builds CSS variables, Tailwind v4 @theme, Tailwind v3 preset, TypeScript, Swift, Kotlin, Android XML, and Figma Variables JSON in one command.
- uivars doctor scans for hardcoded colors, primitive token use, unused tokens, broken aliases, and WCAG AA contrast failures, and gives a 0 to 100 score that fails CI below 80.
- uivars figma-import and figma-export round trip Figma Variables JSON, so modes become themes without an Enterprise plan.
- uivars agent writes DESIGN.md, AGENTS.md, and llms.txt, so coding agents use the closed token list instead of inventing colors.

What it does not do:
- No hosted dashboard, no Figma plugin, no visual diff, no doctor --fix that rewrites your code. The repo is the dashboard, and doctor reports, humans decide.
- It is not a component library, and it is not a replacement for Style Dictionary if you already have a working Style Dictionary setup. It shares the same DTCG format, so the two can share tokens.json.

Repo: https://github.com/NurRehman/uivars

Install it with `npm install uivars`. I am looking for honest feedback, especially from teams with multi-brand themes or Tailwind v4 setups. What breaks first?
