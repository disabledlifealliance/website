# disAbled Life Alliance website

The marketing website for disAbled Life Alliance: plain HTML and CSS, no framework, no build step.
disAbled Life owns this repository and the hosting account. Every change is reviewed before it goes live.

## How changes go live

1. **Make the change on a branch**, never directly on `main`.
2. **Open a pull request.** Automatic checks run, and Vercel posts a **preview link** showing exactly how the site will look.
3. **Review the preview.** Ben Chutz (or a named disAbled Life reviewer) checks the page and approves the pull request.
4. **Merge.** Merging to `main` publishes the change to the live site within a minute or two.
5. **Undo, if needed.** In Vercel, open Deployments, pick the previous version and choose "Promote to Production". Or revert the pull request on GitHub.

A draft article is simply an open pull request. Merging it publishes it.

## Editing with Claude Code or Codex

Connect your GitHub account and choose `disabledlifealliance/website` in [Claude Code](https://claude.ai/code) or [Codex](https://chatgpt.com/codex). Select only this repository if GitHub asks which repositories to authorize.

Use this prompt for a first edit. Replace the text in brackets with your wording.

```text
Follow AGENTS.md. Start a new branch from the agreed base. On [page], change “[old text]” to “[new text]”. Run npm test and report the result. Open a draft pull request if the checks pass and give me its preview link when available. Stop before merging.
```

For a follow-up to an open draft, continue on that draft’s branch. For a separate edit, use `main` as the base. To add an article or newsletter, follow [docs/articles.md](docs/articles.md). Preview the page and merge when you want it to go live.

## Folder layout

| Path | What it holds |
|---|---|
| `index.html`, `*/index.html` | Pages. Each folder is one web address, for example `contact/index.html` is `/contact/`. |
| `blog/` | The News page and new articles. `blog/_template/` is the template to copy for each new article. |
| `insights/` | The 19 articles moved from WordPress. They keep their WordPress addresses, so they need no redirects. New articles go in `blog/`. |
| `docs/articles.md` | How to add, edit and publish articles and newsletters. |
| `assets/css/tokens.css` | Colors, fonts and spacing shared with the Innovation Gateway. Change these values only here. |
| `assets/css/base.css` | Shared page styles. |
| `assets/css/gateway-drawer.css`, `assets/js/gateway-drawer.js` | The orange "Gateway" tab and drawer (Ben C's design, 15 December 2026). It is on every page and opens the real Gateway in a panel (an iframe): a side panel on screens 768px and wider, a sheet that slides up from a bottom bar on phones. How it works and the message contract with the Gateway are described at the top of the script. Coordinate changes with the Gateway team. |
| `assets/js/latest-newsletters.js` | Shows the three newest items of any type on the home page, read from the list in `blog/index.html`. |
| `assets/js/hubspot-form.js` | Sends contact and newsletter forms to HubSpot. |
| `assets/fonts/` | Self-hosted fonts (Lexend for headings, Atkinson Hyperlegible Next for body text), both under the SIL Open Font License. |
| `vercel.json` | Hosting settings: security headers and redirects. Changes need review by the Gateway team. |
| `scripts/` | Automatic checks. |

## Run it on your computer

```bash
npm install
npm start          # serves the site at http://localhost:3000
npm test           # site rules, HTML validation and the accessibility test
```

The first time, run `npx playwright install chromium` so the accessibility test has a browser.

## Forms (HubSpot)

Forms post directly to HubSpot's public form-submission endpoint. No API key is needed or allowed. See the comments at the top of `assets/js/hubspot-form.js`. For each form, create a matching form in HubSpot, then copy its Portal ID and Form ID into the page.

## Launch checklist (website-specific)

- [ ] Replace `robots.txt` with the launch version (instructions inside the file) and add `sitemap.xml`.
- [ ] Every old WordPress address has a page or a redirect in `vercel.json`. The 19 articles keep their addresses.
- [ ] Nothing depends on WordPress. `npm test` checks the files; before the old server is switched off, test the whole site with it blocked.
- [ ] Real HubSpot Portal and Form IDs in every form, with a test submission received in HubSpot.
- [ ] Analytics added and allowed in the security policy in `vercel.json` (needs approval).
- [ ] Gateway drawer tested against the live Gateway: the Gateway allows this site to frame it (its `frame-ancestors`), and sends the `ready` and `close` messages.
- [ ] Manual keyboard and screen reader pass on every page, and Ben Chutz's visual review.
- [ ] Confirm the fallback contact email shown on form errors.
