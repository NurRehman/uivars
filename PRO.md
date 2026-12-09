# uivars Pro

Pro is a separate paid add-on for teams. $49 per developer, one
time, or $99 per team per year. See PRICING.md for how to buy and
activate a license key. The free package stays free and MIT.

## Token Impact

You change a token. What breaks? Impact answers that before you
ship it.

Run:

`uivars-pro impact old.json new.json --dir src`

It compares the two token files, scans your source for real use,
and reports each changed token with the files that use it. For
example, if you remove `color.danger`, it lists every file that
uses `var(--color-danger)` or `bg-danger`, and marks the change
breaking. If you change a brand color that no component uses
directly, it says so, and the change is not breaking.

Add `--json` for a machine report, and `--fail-on-breaking` to
fail CI when a breaking token has affected files.

What it does not do: it does not rewrite your code. It reports.
You decide. It scans CSS, JavaScript, TypeScript, Vue, HTML,
Swift, and Kotlin files for CSS variables, Tailwind classes,
token helpers, and plain token names. It caps the report at 500
hits, so a very large repo stays readable.

## Live Figma sync and multi-brand workspace

Free Figma sync uses a JSON export. Pro talks to the Figma API
with a personal access token, so there is no manual export.

Pull variables into tokens:

`uivars-pro figma-pull --file <fileKey> --token <token> --out tokens.json`

Push tokens back to Figma:

`uivars-pro figma-push --file <fileKey> --token <token> --in tokens.json`

Watch Figma and write only when the variables change:

`uivars-pro figma-watch --file <fileKey> --token <token> --interval 60 --out tokens.json`

Push sends color, float, string, and boolean variables into one
collection named uivars, with a mode per theme. Token types with
no Figma Variables type, such as fontFamily, shadow, duration,
and cubicBezier, are skipped with a warning. If Figma rejects
a write, the command says so and does not claim success. The
token is never printed or logged.

Multi-brand works from a folder with `base.json` and one
`brand-<name>.json` file per brand. Each brand file declares
token value overrides, theme overrides, or full token groups.
Run:

`uivars-pro brands build --dir brands --out dist-brands`

Each brand is built into its own folder, with a `brands.json`
index and a preview page listing the brands.

## What Pro is not

Pro is not a hosted dashboard, not a Figma plugin, and not a
component library. It is a command line add-on that runs on
your machine and in your CI, with a license key checked offline.
