# Contributing to uivars

Thanks for looking. This is a small project, and the rules are small too.

## How to run it

```bash
npm test
node bin/uivars.js build tokens.json --out dist
node bin/uivars.js doctor src
```

Tests must pass before you send anything. `npm test` runs 15 tests with no dependencies. If you change a build output, run the build and check the files in `dist/` by reading them, not by assuming they are right.

## What to work on

- A bug with a failing test is the best first contribution. Add the test, then fix the bug.
- A missing output format is welcome if it comes from the same `tokens.json` and adds no dependency.
- A docs fix is welcome if it is plain, short, and true. No marketing language, no em dashes.

## What not to send

- No new dependencies. Zero is a feature.
- No hosted service, no Figma plugin, no `doctor --fix` that rewrites user code. Those are deliberate omissions, see RESEARCH.md.
- No changes that break the DTCG format or the existing outputs without a note in CHANGELOG.md.

## How to send it

Fork the repo, make a small change, run the tests and the doctor, and open a pull request with a short description of what changed and why. One change per pull request, please. I will review it and say plainly if it fits or not.
