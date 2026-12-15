# Adding and editing articles and newsletters

Articles are plain HTML pages in this repository. There is no admin screen, database or outside service.
Two places hold everything:

| What | Where |
|---|---|
| The article itself | Its own folder: `blog/<slug>/index.html`. The 19 older articles are in `insights/<slug>/`, so their addresses stay the same. |
| The record of every article: title, date, type, picture and link | The list in `blog/index.html`, one `<li>` each, newest first |

The News page shows that list. The home page reads the same list and shows the three newest newsletters,
so a new newsletter appears there by itself. Never edit the home page to add one.

## For Ben: what to send Claude Code

Open this repository in Claude Code and write something like this, with the text and pictures attached:

```text
Follow docs/articles.md. Add this as a newsletter dated January 15, 2027, by Ben Chutz.
The text and the picture are attached. Open a draft pull request and give me the preview link. Don't merge.
```

Claude needs these. It should ask for anything missing rather than guess:

- the final text
- the type: newsletter, press release, Gateway update or news
- the author and the publication date
- a picture we have the right to use, and where it came from (optional; the card shows a plain picture symbol without one)

Read the preview, ask for changes in the same conversation, then approve and merge the pull request. Merging publishes it.

## For Claude and developers: adding an article

1. Follow `AGENTS.md`. Start a branch from `main`, or continue on the branch you were told to use.
2. Copy `blog/_template/` to `blog/<slug>/`. The slug is the short title in lowercase words joined by hyphens. Never change it after publishing.
3. Fill in every part marked EDIT, then delete the template comment and the EDIT notes:
   - `<title>`: at most 70 characters, including ` | disAbled Life Alliance`. The full headline goes in the `<h1>`.
   - description: one or two plain sentences
   - canonical address: `https://disabledlifealliance.com/blog/<slug>/`
   - type, headline, author and both dates
4. Put the text in as supplied. Don't rewrite it. If something looks wrong, say so in the pull request.
   - Use `<h2>` and `<h3>` for headings, and real lists and quotes.
   - Link to our own pages as `/contact/`, not with the full address.
   - Leave out personal email addresses and phone numbers. Link to `/contact/` instead.
   - Link to videos and forms. Don't embed them.
5. Pictures go in `assets/img/news/`. Save them as WebP or JPEG, 720 × 405 pixels for the News card and at most 1440 pixels wide
   in the article. Remove camera and location data. Use only pictures we own or have permission for, and note the source in the pull request.
   Describe the picture in `alt` on the article page.
6. Add one `<li>` to the list in `blog/index.html`, in date order with the newest first. Copy the one above or below it and change:
   - `data-type`: `newsletter`, `press-release`, `gateway-update` or `news`
   - the picture, with `alt=""` because the headline beside it says the same thing.
     With no picture, copy a card that shows the plain picture symbol instead.
   - both dates and the type
   - the address and the headline, word for word as in the article's `<h1>`
7. Run `npm test`. It fails if the list and the article disagree, an article is missing from the list, the order is wrong, or anything points to WordPress.
8. Look at the article, the News page and (for a newsletter) the home page, on a phone-sized and a desktop-sized screen, in light and dark mode.
9. Open a draft pull request with the preview link. Stop there. A person merges it.

## Other changes

- **Edit an article:** change its page. If the headline, date or type changes, change the list too.
- **Change the type:** change `data-type` and the label in the list, and the small line above the headline on the article page.
- **Remove an article:** delete its folder and its `<li>`, and add a redirect from its address to `/blog/` in `vercel.json`.
- **An article someone else published:** write a short summary of our own, name the publication, author and date, and link to the original.
  Don't copy their text or pictures. The articles in `insights/` marked "In the news" show the layout to copy.
- **Schedule an article:** nothing publishes by itself. Keep the pull request open and merge it on the day.
- **Undo:** revert the pull request on GitHub, or promote the previous version in Vercel.
