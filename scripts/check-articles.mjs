// Checks the article list and keeps the site independent of WordPress. Run with: npm run check
// 1. Every article in blog/index.html has a page, and its title, date and picture match. Every article page is listed.
// 2. Nothing on the site loads from, or links to, the old WordPress websites.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const NOT_LISTED = new Set(["/blog/_template/", "/blog/exploring-the-innovation-gateway/"]); // the template, and a draft awaiting a decision
const read = (path) => readFileSync(join(ROOT, path), "utf8");
const problems = [];

// ---- 1. The article list ----
const text = (html = "") => html.replace(/<!--.*?-->|<[^>]+>/gs, "").replace(/\s+/g, " ").trim();
const longDate = (day) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" });

const news = read("blog/index.html");
const types = new Map([...news.matchAll(/data-filter="([^"]+)"[^>]*>([^<]+)</g)].map(([, type, label]) => [type, label]));
types.delete("all");
const cards = [...news.matchAll(/<li class="news-card[^"]*" data-type="([^"]*)">(.*?)<\/li>/gs)];
const listed = new Set();
let previous = "9999-12-31";

for (const [, type, card] of cards) {
  const address = card.match(/<h2><a href="([^"]+)"/)?.[1] ?? "(no link)";
  const need = (ok, message) => { if (!ok) problems.push(`blog/index.html, ${address}: ${message}`); };
  const [, day = "", shown = "", label = ""] = card.match(/<time datetime="(\d{4}-\d{2}-\d{2})">([^<]+)<\/time> · ([^<]+)</) ?? [];
  const title = text(card.match(/<h2>(.*?)<\/h2>/s)?.[1]);

  need(types.has(type), `data-type="${type}" doesn't match a filter button.`);
  // The button says "Newsletters" and the card says "Newsletter".
  need([types.get(type), types.get(type)?.replace(/s$/, "")].includes(label.trim()), `the label "${label.trim()}" doesn't match data-type="${type}".`);
  need(day && longDate(day) === shown, `the date "${shown}" doesn't match datetime="${day}".`);
  need(day <= previous, "is out of date order. Newest goes first.");
  need(!listed.has(address), "is listed twice.");
  if (day) previous = day;
  listed.add(address);

  const picture = card.match(/<img src="([^"]+)"/)?.[1];
  need(!picture || (picture.startsWith("/assets/") && existsSync(join(ROOT, picture))), `the picture ${picture} isn't in assets/.`);

  const page = join(address, "index.html");
  if (!/^\/(blog|insights)\/[a-z0-9-]+\/$/.test(address) || !existsSync(join(ROOT, page))) {
    need(false, "there is no article page at this address.");
    continue;
  }
  const article = read(page);
  need(text(article.match(/<h1[^>]*>(.*?)<\/h1>/s)?.[1]) === title, "the title isn't the same as on the article page.");
  need(article.includes(`<time datetime="${day}">${shown}</time>`), "the date isn't the same as on the article page.");
  need(article.includes(`<link rel="canonical" href="https://disabledlifealliance.com${address}">`), "the article page's canonical address is wrong.");
}
if (!cards.length) problems.push("blog/index.html: no articles found in the list.");

for (const folder of ["blog", "insights"]) {
  for (const name of readdirSync(join(ROOT, folder))) {
    const address = `/${folder}/${name}/`;
    if (!statSync(join(ROOT, folder, name)).isDirectory() || NOT_LISTED.has(address)) continue;
    if (!listed.has(address)) problems.push(`${address}: this article isn't in the list in blog/index.html.`);
  }
}

// ---- 2. No WordPress ----
const WORDPRESS = /\/wp-(json|content|includes|admin|login)|xmlrpc\.php|assetcdn\.net|(www\.)?disabledlifefoundation\.org\//i;
const MAIN_SITE = /https?:\/\/(www\.)?disabledlifealliance\.com/i; // fine in a canonical address, never to load or link to
const SKIP = new Set(["node_modules", ".git", ".github", ".claude", ".vercel", "scripts", "docs"]);

(function walk(folder) {
  for (const name of readdirSync(folder)) {
    if (SKIP.has(name)) continue;
    const path = join(folder, name);
    if (statSync(path).isDirectory()) { walk(path); continue; }
    if (!/\.(html|css|js|json|svg)$/.test(name)) continue;
    const own = readFileSync(path, "utf8").replace(/<link rel="canonical"[^>]*>/g, "").replace(/<meta property="og:[^>]*>/g, "");
    const found = own.match(WORDPRESS) ?? own.match(MAIN_SITE);
    if (found) problems.push(`${relative(ROOT, path)}: uses the old WordPress site or a full address for this one (${found[0]}). Keep files in assets/ and link with /page/ addresses.`);
  }
})(ROOT);

if (problems.length) {
  console.error(`Found ${problems.length} problem(s):\n- ` + problems.join("\n- "));
  process.exit(1);
}
console.log(`All ${cards.length} articles match their pages, and nothing depends on WordPress.`);
