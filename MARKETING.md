# Marketing plan for uivars

Short, honest, and measurable. The goal is not a launch spike. The goal is that a UI or UX dev who searches for design tokens finds uivars, understands it in 30 seconds, and can try it in 2 minutes.

## Who it is for

UI and UX devs, frontend engineers, and small design system teams who have tokens in Figma and in code and no pipeline between them. They use React, Angular, or Vue, and Tailwind v4 or plain CSS. They do not want a hosted platform or a per seat bill.

## Target searches

npm search: uivars, ui tokens, design tokens, dtcg, tailwind v4 design tokens, figma variables, design system tokens.

Google: "uivars", "UI design tokens", "design tokens for Tailwind v4", "how to sync Figma Variables to code without Enterprise", "how to check design token drift in CI", "how to do dark mode with CSS variables", "DTCG tokens to Swift and Kotlin".

GitHub search: design tokens, dtcg, tailwind v4, figma variables, ui tokens.

## Where to post

- npm: publish 0.1.0 once approval clears, with the keywords in package.json. This is the main install path.
- GitHub: set the description, website, and topics listed in docs/github-repo-settings.md. Pin the repo on the profile.
- LinkedIn: post the launch post in docs/social.md once, then one follow up post a week later with a real example, a theme flip or a doctor score before and after.
- X: post the short launch post in docs/social.md, then reply to design token threads with a link only when it answers the question.
- Reddit: post in r/Frontend with the post in docs/social.md, once. Answer comments for a day. Do not post the same text in other subs the same week.
- Dev.to: publish one article, the why another library story from the README, with the install and quick start. Link to GitHub and the docs page.
- Hacker News: one Show HN post, title "Show HN: uivars, UI design tokens in one command", with a plain first comment explaining what it does and what it does not do. Post once, on a weekday morning Toronto time.

## What to measure

- npm downloads per week for uivars, from the npm page.
- GitHub stars, forks, and issues per week.
- Search rank for "uivars" and for "UI design tokens" on Google, checked weekly, not daily.
- Clicks from the docs page to GitHub, if that is ever measured. No tracking is on the docs page now, so do not invent numbers.
- Issues and pull requests. A real issue from a stranger is a better signal than a download spike.

## What NOT to do

- No paid ads yet. The product is 0.1.0. Spend the money after real users say what is missing.
- No keyword stuffing. The README and docs name the searches once, in real sentences, and stop there.
- No fake reviews, no fake stars, no asking friends to star without trying it. A star from someone who never ran it is noise.
- No cross posting the same launch text to five places in one day. It reads as spam and it burns the Reddit and Hacker News posts.
- No claiming npm install works live until a release is actually live on npm. Check `npm view uivars version` first.
