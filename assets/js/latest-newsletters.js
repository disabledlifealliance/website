// Shows the three most recent newsletters on the home page.
// The list of articles on the News page (blog/index.html) is the only place they are recorded.
// This file reads that list, so a newsletter added there appears here by itself.
// If the list can't be read, the sentence already on the page stays in place.
const place = document.querySelector("[data-latest-newsletters]");

async function showNewsletters() {
  const response = await fetch("/blog/", { signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`the News page answered ${response.status}`);
  const news = new DOMParser().parseFromString(await response.text(), "text/html");

  const published = (card) => card.querySelector("time").dateTime;
  const latest = [...news.querySelectorAll('.news-list > [data-type="newsletter"]')]
    .sort((a, b) => published(b).localeCompare(published(a)))
    .slice(0, 3);
  if (!latest.length) return;

  const list = document.createElement("ul");
  list.className = "news-grid";
  for (const card of latest) {
    // On Home the titles sit under the section's own h2, so they become h3.
    const heading = document.createElement("h3");
    heading.append(...card.querySelector("h2").childNodes);
    card.querySelector("h2").replaceWith(heading);
    list.append(document.importNode(card, true));
  }
  place.replaceChildren(list);
}

if (place) showNewsletters().catch((error) => console.warn("Newsletters not loaded:", error.message));
