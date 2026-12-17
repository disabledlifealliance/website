// Automated accessibility test (axe, WCAG 2.2 A and AA) on every page, at desktop and phone sizes,
// with the Gateway drawer both closed and open. Run with: npm run a11y
// This catches many, not all, problems. A manual keyboard and screen reader check is still needed.
import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
import { once } from "node:events";
import { createServer } from "node:http";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, extname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".txt": "text/plain", ".json": "application/json" };
const server = createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = join(ROOT, p);
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, "index.html");
  if (!existsSync(f)) { res.writeHead(404); return res.end("not found"); }
  res.writeHead(200, { "Content-Type": TYPES[extname(f)] || "application/octet-stream" });
  res.end(readFileSync(f));
});
server.listen(0, "127.0.0.1");
await once(server, "listening");
const base = `http://127.0.0.1:${server.address().port}`;

const pages = [];
(function walk(dir, url) {
  for (const n of readdirSync(dir)) {
    if (["node_modules", ".git", ".github", "scripts", "assets"].includes(n)) continue;
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p, url + n + "/");
    else if (n === "index.html") pages.push(url);
    else if (n.endsWith(".html")) pages.push(url + n);
  }
})(ROOT, "/");

const browser = await chromium.launch();
let failures = 0;
for (const vp of [{ name: "desktop", width: 1280, height: 800 }, { name: "phone", width: 375, height: 740 }]) {
  const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
  const page = await context.newPage();
  // The open drawer embeds the live Gateway in an iframe. This test checks the website, so the Gateway is
  // replaced by a small local stand-in page (the Gateway has its own accessibility test).
  await context.route("https://gateway.disabledlifealliance.com/**", (route) => route.fulfill({
    status: 200, contentType: "text/html",
    body: '<!doctype html><html lang="en"><head><title>Innovation Gateway (test stand-in)</title></head><body><main><h1>Innovation Gateway</h1><p>Test stand-in.</p></main></body></html>',
  }));
  for (const path of pages) {
    await page.goto(base + path);
    for (const state of ["closed", "open"]) {
      if (state === "open") {
        // The tab is a button at every size: a side tab on desktop, a bottom bar that opens a sheet on phones.
        const tab = page.locator("button.gw-tab-button");
        if (!(await tab.count()) || !(await tab.isVisible())) continue;
        await tab.click();
        await page.waitForSelector(".gw-drawer[open]");
      }
      // With the drawer open, the page behind is inert (hidden from assistive technology) and was already
      // checked in the "closed" run, so the open run checks the panel and the Gateway frame inside it.
      // Without this, axe still counts the inert page's <main> next to the frame's <main> (landmark-unique).
      const axe = new AxeBuilder({ page });
      if (state === "open") axe.include(".gw-drawer");
      const r = await axe.withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
      if (r.violations.length) {
        failures += r.violations.length;
        console.error(`\n${vp.name} ${path} (drawer ${state}):`);
        for (const v of r.violations) console.error(`  - ${v.id}: ${v.help} (${v.nodes.length} element(s)) ${v.helpUrl}`);
      }
      if (state === "open") { await page.keyboard.press("Escape"); await page.waitForSelector(".gw-drawer:not([open])", { state: "attached" }); }
    }
  }
  await context.close();
}
await browser.close();
server.close();
if (failures) { console.error(`\n${failures} accessibility problem(s) found.`); process.exit(1); }
console.log(`No automated accessibility problems on ${pages.length} pages (desktop and phone; Gateway drawer closed and open).`);
