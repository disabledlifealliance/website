# Rules for AI assistants and developers working on this site

This file is read by Claude, Codex and other AI tools before they change anything. People should follow it too.

## What this site is

The disAbled Life Alliance marketing website. Plain, hand-written HTML and CSS with a little vanilla JavaScript. No framework, no build step, no database. It is hosted on Vercel from the `main` branch of this repository, both owned by disAbled Life.

## How to work

- **Never commit to `main`.** Create a branch, make the change and open a pull request with a short plain-English summary. A person approves every merge.
- **Keep changes small and focused.** One topic per pull request.
- **Run `npm test` before opening the pull request** and fix anything it reports.
- **Don't publish, deploy, merge or change settings yourself.** Your job ends at the pull request.

## Non-negotiable rules

1. **Accessibility: WCAG 2.2 AA on every page.**
   - One `<h1>` per page, with headings in order and no skipped levels.
   - Every page keeps the skip link, the `<header>`, `<main id="main">` and `<footer>` landmarks, and `lang="en"`.
   - Every image has meaningful `alt` text, or `alt=""` if purely decorative.
   - Link text says where it goes, never "click here".
   - Form fields have visible `<label>`s. Errors are described in words, not only color.
   - Use colors only through the variables in `assets/css/tokens.css`. Never put eyebrow-blue text on mid-blue or light-blue backgrounds (contrast too low).
   - Controls are at least 44 by 44 pixels, and keyboard focus is always visible.
2. **No inline code.** No `<script>` without `src`, no `<style>` blocks, no `style="..."` attributes, no `onclick=` handlers. The security policy blocks them. Use files in `assets/`.
3. **No third-party scripts, fonts, embeds or trackers** without written approval from disAbled Life. Adding one also means updating the security policy in `vercel.json`.
4. **No secrets.** Never add passwords, API keys, private tokens or personal contact details of members to any file. HubSpot form IDs are public and fine.
5. **No WordPress.** Nothing may load from, link to or rely on the old WordPress sites or their server. They will be shut down. `npm test` checks this.
6. **No page builders, frameworks, paid themes or plugins.** Keep it plain HTML and CSS.

## Files that need extra review (see .github/CODEOWNERS)

`vercel.json`, `.github/`, `assets/css/tokens.css`, `assets/css/gateway-drawer.css`, `assets/js/` and this file. Changes there are reviewed by the Gateway team as well as disAbled Life.

## Common tasks

- **New article:** copy `blog/_template/` to `blog/<slug>/` (lowercase words joined by hyphens). Fill in every part marked EDIT, including the title, description, canonical address, category, author and date. Then add it to the list in `blog/index.html`, which feeds both the News page and the home page. Follow `docs/articles.md` for every article or newsletter.
- **New page:** copy an existing page's folder. Keep the head, skip link, header, footer and the Gateway drawer script exactly as they are, and add the page to the navigation if it belongs there.
- **Text change:** edit only the text asked for. Don't restyle or restructure nearby content.
- **Moved or removed page:** add a 301 redirect to `"redirects"` in `vercel.json`, for example `{ "source": "/old-path/", "destination": "/new-path/", "permanent": true }`.
