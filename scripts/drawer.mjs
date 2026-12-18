// Behavior test for the Gateway drawer's title link, at desktop and phone sizes. Run with: npm run drawer
// It checks that "Innovation Gateway" at the top of the open panel brings the panel back to the Gateway's
// home page, by pointer and by keyboard, without leaving the website page, and that the panel still opens
// with focus on Expand. The live Gateway is replaced by small local stand-in pages.
// Other browsers, if installed: DRAWER_BROWSERS=chromium,firefox,webkit npm run drawer
import * as playwright from "playwright";
import { once } from "node:events";
import { createServer } from "node:http";
import { readFileSync, statSync, existsSync } from "node:fs";
import { join, extname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".txt": "text/plain", ".json": "application/json" };
const server = createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = join(ROOT, p);
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, "index.html");
  if (!existsSync(f)) { res.writeHead(404); return res.end("not found"); }
  res.writeHead(200, { "Content-Type": TYPES[extname(f)] || "application/octet-stream" });
  res.end(readFileSync(f));
});
server.listen(0, "127.0.0.1");
await once(server, "listening");
const base = `http://127.0.0.1:${server.address().port}`;

const GATEWAY = "https://gateway.disabledlifealliance.com";
const HOME = GATEWAY + "/";
const LISTING = GATEWAY + "/listings/demo/";
// Stand-in Gateway: a home page with a link to one listing page. Like the real Gateway, each page tells the
// website which page it is showing.
const standIn = (path) => `<!doctype html><html lang="en"><head><title>Stand-in ${path}</title></head><body><main>
<h1>Stand-in ${path}</h1><p><a id="to-listing" href="/listings/demo/">Demo listing</a></p></main>
<script>parent.postMessage({ source: "dla-gateway", type: "ready", path: location.pathname + location.search }, "*");</script></body></html>`;

let failures = 0;
let where = "", shown = "";
function check(ok, label) {
  if (ok) return;
  failures += 1;
  if (shown !== where) { console.error(`\n${where}:`); shown = where; }
  console.error(`  - FAILED: ${label}`);
}

const engines = (process.env.DRAWER_BROWSERS || "chromium").split(",").map((s) => s.trim()).filter(Boolean);
for (const engine of engines) {
  const browser = await playwright[engine].launch();
  for (const vp of [{ name: "desktop", width: 1280, height: 800 }, { name: "phone", width: 375, height: 740 }]) {
    where = `${engine}, ${vp.name}`;
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    let homeLoads = 0;
    await context.route(GATEWAY + "/**", (route) => {
      const u = new URL(route.request().url());
      if (u.pathname === "/") homeLoads += 1;
      return route.fulfill({ status: 200, contentType: "text/html", body: standIn(u.pathname) });
    });
    const page = await context.newPage();
    try {
    const websitePage = base + "/gateway/";
    await page.goto(websitePage);
    await page.locator("button.gw-tab-button").click();
    await page.waitForSelector(".gw-drawer[open]");
    // Wait for the slide-in to end: a click inside the frame is aimed where the frame is at that moment.
    await page.waitForFunction(() => !document.querySelector(".gw-drawer").classList.contains("gw-opening"));

    const frameAt = (url) => page.waitForFunction((want) => {
      const f = document.querySelector("iframe.gw-frame");
      return f && f.dataset.seen === want;
    }, url, { timeout: 5000 }).then(() => true, () => false);
    // The frame is on another origin, so its address can't be read from the page. The stand-in reports its
    // path, as the real Gateway does; this records the last one on the frame element for the test to read.
    await page.evaluate((gateway) => {
      window.addEventListener("message", (e) => {
        if (e.origin !== gateway || !e.data || e.data.type !== "ready") return;
        document.querySelector("iframe.gw-frame").dataset.seen = gateway + e.data.path;
      });
    }, GATEWAY);
    const frameEl = page.locator("iframe.gw-frame");
    const gw = page.frameLocator("iframe.gw-frame");
    const link = page.locator(".gw-drawer .gw-title a.gw-home");
    const expand = page.locator(".gw-drawer a.gw-expand");

    // 1. The panel as it opens.
    check(await page.evaluate(() => document.activeElement && document.activeElement.classList.contains("gw-expand")), "first focus on open is Expand");
    check((await page.locator(".gw-drawer").getAttribute("aria-label")) === "Innovation Gateway", "the panel is named Innovation Gateway");
    check((await link.count()) === 1 && (await link.textContent()) === "Innovation Gateway", "the title holds one link reading Innovation Gateway");
    check((await link.getAttribute("aria-label")) === "Innovation Gateway home", "the link's name says where it goes");
    check((await link.getAttribute("href")) === HOME, "the link's address is the Gateway home");
    const box = await link.boundingBox();
    check(box && box.height >= 44 && box.width >= 44, `the link is at least 44 by 44 pixels (${box && Math.round(box.width)} by ${box && Math.round(box.height)})`);

    // 2. Go to a listing inside the panel, then use the title link.
    await gw.locator("#to-listing").click();
    check(await frameAt(LISTING), "the stand-in listing page opens in the panel");
    check((await expand.getAttribute("href")) === LISTING, "Expand points at the listing");
    await link.click();
    check(await frameAt(HOME), "pointer: the title link shows the Gateway home in the panel");
    check(page.url() === websitePage, "the website page itself did not change");
    check(await page.locator(".gw-drawer[open]").count() === 1, "the panel is still open");
    check((await expand.getAttribute("href")) === HOME, "Expand points at the Gateway home again");
    check((await frameEl.getAttribute("src")) === HOME, "the frame's address is the Gateway home");

    // 3. Keyboard: Enter on the title link.
    await gw.locator("#to-listing").click();
    check(await frameAt(LISTING), "the listing opens again");
    await link.focus();
    await page.keyboard.press("Enter");
    check(await frameAt(HOME), "keyboard: Enter on the title link shows the Gateway home in the panel");

    // 4. On the home page already: the link loads it afresh (clears any filters, back to the top).
    const before = homeLoads;
    await page.evaluate(() => { delete document.querySelector("iframe.gw-frame").dataset.seen; });
    await link.click();
    check(await frameAt(HOME) && homeLoads === before + 1, "on the home page, the title link loads the home page afresh");

    // 5. With Control held, the link is left to the browser (new tab or window with the full Gateway).
    const untouched = await page.evaluate(() => {
      const a = document.querySelector(".gw-drawer a.gw-home");
      let prevented = null;
      const watch = (e) => { prevented = e.defaultPrevented; e.preventDefault(); };
      document.addEventListener("click", watch);
      a.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, ctrlKey: true }));
      document.removeEventListener("click", watch);
      return prevented === false;
    });
    check(untouched, "with Control held, the drawer leaves the link to the browser");

    // 6. Closing still works and focus returns to the tab.
    await page.keyboard.press("Escape");
    await page.waitForSelector(".gw-drawer:not([open])", { state: "attached" });
    check(await page.evaluate(() => document.activeElement && document.activeElement.classList.contains("gw-tab-button")), "after closing, focus is back on the Gateway tab");
    } catch (err) {
      // For example, the website page itself was replaced, so the panel is gone.
      check(false, `the test could not finish (website page now at ${page.url()}): ${String(err && err.message).split("\n")[0]}`);
    }
    await context.close();
  }
  await browser.close();
}
server.close();
if (failures) { console.error(`\n${failures} drawer check(s) failed.`); process.exit(1); }
console.log(`Gateway drawer title link: all checks pass (${engines.join(", ")}; desktop and phone).`);
