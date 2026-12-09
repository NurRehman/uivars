# Pricing

uivars is free. Pro is for teams who want to know what a token
change breaks, and to keep Figma and code in step without manual
exports.

## Free

Free, MIT, forever. Install with `npm install uivars`.

- One build, every platform: CSS variables, Tailwind v4 and v3, TypeScript, Swift, Kotlin, Android XML, resolved JSON, and Figma Variables JSON.
- DTCG 2025.10 native, with light, dark, and brand themes.
- Token doctor in CI, with a 0 to 100 Token Health Score and WCAG AA checks.
- Figma Variables JSON import and export, with a free Figma account.
- Agent files: DESIGN.md, AGENTS.md, and llms.txt from the same tokens.
- Diff with breaking change detection and a semver suggestion.
- Zero dependencies, Node 18 or newer.

## Pro

$49 per developer, one time. Or $99 per team per year.

Pro is a separate paid add-on, in a private package. It depends on
the free package, it does not replace it. The free package stays
MIT and stays free.

Pro includes:

- Token Impact. Compare two token files and scan your source for
  real use. It lists which files use each changed token and
  whether the change is breaking, and it can fail CI on a
  breaking change. See PRO.md.
- Live Figma sync. Pull Figma Variables into tokens.json with the
  Figma API, push tokens back, and watch Figma for changes.
  See PRO.md.
- Multi-brand workspace. Build every brand from one base file
  plus one override file per brand, with a brands index and a
  preview page. See PRO.md.

## How to buy

- Single developer, $49 CAD one time: [Buy uivars Pro](https://buy.stripe.com/9B6aEW59X2o63PN6kRcbC00)
- Team, $99 CAD per year: [Buy uivars Pro for your team](https://buy.stripe.com/5kQ5kC31P1k2bif8sZcbC01)

Checkout is by Stripe, in CAD, no tax is added. After you pay,
the owner sends your license key by email. A key is tied to an
email and an expiry date. Activate it with:

`uivars-pro license activate <key>`

Check it with:

`uivars-pro license status`

## Refund

If Pro does not work for you, email the owner within 30 days of
buying and ask for a refund. Say what broke. Refunds are given
in plain words, no forms, no fuss.

## What Pro is not

Pro is not a hosted dashboard, not a per seat monthly bill, and
not a paywall on the free features above. The free build, doctor,
Figma JSON sync, diff, and agent files stay free.
