// Quick rule checks on every HTML page. Run with: npm run check
// Fails the pull request if a page breaks one of the site rules in AGENTS.md.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SKIP = new Set(["node_modules", ".git", ".github", "scripts"]);
const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(html|css|js|svg|json|txt|md)$/.test(name)) files.push(p);
  }
})(ROOT);

const problems = [];
// Keep the unapproved guide out of search results until it joins the News list.
const draft = "blog/exploring-the-innovation-gateway/";
if (readFileSync(join(ROOT, "sitemap.xml"), "utf8").includes(draft)) {
  problems.push("sitemap.xml: remove the draft Gateway guide.");
}
const SECRET = [/sk-[A-Za-z0-9_-]{20,}/, /pat-[a-z0-9]{2,}-[0-9a-f-]{20,}/i, /ghp_[A-Za-z0-9]{30,}/, /AKIA[0-9A-Z]{16}/, /-----BEGIN [A-Z ]*PRIVATE KEY-----/, /xox[baprs]-[A-Za-z0-9-]{10,}/];

for (const f of files) {
  const rel = relative(ROOT, f);
  const s = readFileSync(f, "utf8");
  for (const re of SECRET) if (re.test(s)) problems.push(`${rel}: looks like it contains a password, token or key. Remove it; secrets never go in this repo.`);
  if (!f.endsWith(".html")) continue;
  const need = (cond, msg) => { if (!cond) problems.push(`${rel}: ${msg}`); };
  if (f === join(ROOT, draft, "index.html")) {
    need(s.includes('<meta name="robots" content="noindex">'), "the draft Gateway guide needs noindex.");
  }
  need(/<html[^>]*\blang="[a-z-]+"/i.test(s), 'the <html> tag needs lang="en".');
  need(/<title>[^<]{3,}<\/title>/i.test(s), "needs a <title>.");
  need(/<meta name="description" content="[^"]{20,}"/i.test(s), "needs a meta description (20+ characters).");
  need((s.match(/<h1[\s>]/gi) || []).length === 1, "needs exactly one <h1>.");
  need(/<main[\s>]/i.test(s), "needs a <main> landmark.");
  need(/class="skip-link"/.test(s), "needs the skip link.");
  need(/gateway-drawer\.js/.test(s) || /data-gateway-drawer="off"/.test(s), "needs the Gateway drawer script (or data-gateway-drawer=\"off\").");
  need(!/<script(?![^>]*\bsrc=)[^>]*>/i.test(s), "has an inline <script>. Put scripts in /assets/js/ (the security policy blocks inline scripts).");
  need(!/<style[\s>]/i.test(s) && !/\sstyle="/i.test(s), "has inline styles. Put styles in /assets/css/ (the security policy blocks inline styles).");
  need(!/\son[a-z]+="/i.test(s), "has an inline event handler (onclick= etc.). Use a script file instead.");
  need(!/<script[^>]+src="https?:\/\//i.test(s), "loads a third-party script. These need approval and a security-policy update first.");
  need(!/(src|href)="http:\/\//i.test(s), "links to an insecure http:// address. Use https://.");
  for (const m of s.matchAll(/<img\b[^>]*>/gi)) need(/\balt="/i.test(m[0]), `has an image without alt text: ${m[0].slice(0, 80)}`);
}

if (problems.length) {
  console.error(`Found ${problems.length} problem(s):\n- ` + problems.join("\n- "));
  process.exit(1);
}
console.log(`All ${files.filter(f => f.endsWith(".html")).length} pages pass the site rules.`);
