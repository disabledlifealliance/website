// Shows the three most recent posts from the WordPress "Newsletters" category on the home page.
// The address and category number are set in index.html, on the element with data-newsletter-feed.
// vercel.json must allow that address under connect-src and img-src.
// If WordPress can't be reached, the sentence already on the page stays in place.
const feed = document.querySelector("[data-newsletter-feed]");

// WordPress sends titles as HTML. Read them as text only, so nothing in a post can run here.
function plainText(html) {
  return new DOMParser().parseFromString(html, "text/html").body.textContent.trim();
}

function element(name, className) {
  const node = document.createElement(name);
  if (className) node.className = className;
  return node;
}

function card(post) {
  const item = element("li", "news-card dla-surface");

  const picture = element("div", "news-picture");
  const media = post._embedded?.["wp:featuredmedia"]?.[0];
  const source = media?.media_details?.sizes?.medium_large?.source_url || media?.source_url;
  if (source?.startsWith("https://")) {
    const image = element("img");
    image.alt = ""; // the title right below says the same thing
    image.loading = "lazy";
    image.decoding = "async";
    image.addEventListener("error", () => image.remove());
    image.src = source;
    picture.append(image);
  }

  const meta = element("p");
  const date = element("time");
  date.dateTime = post.date.slice(0, 10);
  date.textContent = new Date(`${date.dateTime}T00:00:00Z`).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" });
  meta.append(date, " · Newsletter");

  const heading = element("h3");
  const link = element("a");
  link.href = post.link;
  link.textContent = plainText(post.title.rendered);
  heading.append(link);

  item.append(picture, meta, heading);
  return item;
}

async function showNewsletters() {
  const address = new URL(feed.dataset.newsletterFeed);
  address.search = new URLSearchParams({
    categories: feed.dataset.newsletterCategory,
    per_page: "3",
    orderby: "date",
    order: "desc",
    _embed: "wp:featuredmedia",
    _fields: "date,link,title,_links,_embedded"
  });
  const response = await fetch(address, { credentials: "omit", signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`WordPress answered ${response.status}`);
  const posts = (await response.json()).filter((post) => post.link?.startsWith("https://"));
  if (!posts.length) return;
  const list = element("ul", "news-grid");
  list.append(...posts.map(card));
  feed.replaceChildren(list);
}

if (feed) showNewsletters().catch((error) => console.warn("Newsletters not loaded:", error.message));
