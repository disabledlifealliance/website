/*
  Innovation Gateway drawer: a drop-in tab that opens a panel linking into the Gateway.
  Built and maintained by the Gateway team; please don't edit it on the website side.

  Use it by adding these two lines to every page (stylesheet in <head>, script before </body>):
    <link rel="stylesheet" href="/assets/css/gateway-drawer.css">
    <script src="/assets/js/gateway-drawer.js" defer></script>

  Optional settings, as attributes on the <script> tag:
    data-gateway-url="https://gateway.disabledlifealliance.com"   base address of the Gateway
    data-apply-url="https://..."                                  where "Apply to be listed" goes
  To hide the drawer on a page, add data-gateway-drawer="off" to that page's <html> tag.

  Accessibility: uses the native <dialog> element (focus moves into the panel, Escape closes,
  the page behind is inert), returns focus to the tab on close, and respects reduced motion.
*/
(function () {
  "use strict";
  var script = document.currentScript;
  var root = document.documentElement;
  if (root.getAttribute("data-gateway-drawer") === "off") return;

  var base = ((script && script.getAttribute("data-gateway-url")) || "https://gateway.disabledlifealliance.com").replace(/\/+$/, "");
  var applyUrl = (script && script.getAttribute("data-apply-url")) || base + "/apply";

  // Gateway routes (checked against the deployed Gateway). Search and the category
  // filters are query parameters on the Gateway home page: ?q=<terms> and ?type=<category>.
  var ROUTES = {
    search: "/",
    verticals: [
      ["Companies", "/?type=Companies#browse"],
      ["Nonprofits", "/?type=Nonprofits#browse"],
      ["Funds", "/?type=Funds#browse"],
      ["Research", "/?type=Research#browse"]
    ]
  };

  function el(tag, attrs, text) {
    var node = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { node.setAttribute(k, attrs[k]); });
    if (text) node.textContent = text;
    return node;
  }

  function build() {
    if (typeof HTMLDialogElement === "undefined") return; // very old browsers: no drawer, nothing breaks

    var tab = el("button", { type: "button", "class": "gw-tab", "aria-haspopup": "dialog", "aria-expanded": "false", "aria-controls": "gw-drawer" }, "Explore the Gateway");

    var dialog = el("dialog", { id: "gw-drawer", "class": "gw-drawer", "aria-labelledby": "gw-title" });
    var inner = el("div", { "class": "gw-inner" });

    var head = el("div", { "class": "gw-head" });
    head.appendChild(el("h2", { id: "gw-title" }, "Innovation Gateway"));
    var close = el("button", { type: "button", "class": "gw-close", "aria-label": "Close the Gateway panel" }, "Close");
    head.appendChild(close);
    inner.appendChild(head);

    inner.appendChild(el("p", { "class": "gw-intro" }, "Find disability and aging-in-place innovators, funders and researchers."));

    var form = el("form", { "class": "gw-search", role: "search", action: base + ROUTES.search, method: "get" });
    form.appendChild(el("label", { "for": "gw-q" }, "Search the Gateway"));
    var row = el("div", { "class": "gw-search-row" });
    row.appendChild(el("input", { id: "gw-q", name: "q", type: "search", autocomplete: "off" }));
    row.appendChild(el("button", { type: "submit" }, "Search"));
    form.appendChild(row);
    inner.appendChild(form);

    var nav = el("nav", { "aria-label": "Gateway categories" });
    var list = el("ul", { "class": "gw-links" });
    ROUTES.verticals.forEach(function (v) {
      var li = el("li");
      li.appendChild(el("a", { href: base + v[1] }, v[0]));
      list.appendChild(li);
    });
    nav.appendChild(list);
    inner.appendChild(nav);

    var foot = el("div", { "class": "gw-foot" });
    foot.appendChild(el("a", { "class": "gw-cta", href: base + "/" }, "Open the Gateway"));
    foot.appendChild(el("a", { href: applyUrl }, "Apply to be listed"));
    inner.appendChild(foot);

    dialog.appendChild(inner);
    document.body.appendChild(tab);
    document.body.appendChild(dialog);
    root.classList.add("gw-has-tab");

    function open() {
      dialog.showModal();
      tab.setAttribute("aria-expanded", "true");
    }
    function shut() {
      if (dialog.open) dialog.close();
    }
    tab.addEventListener("click", open);
    close.addEventListener("click", shut);
    dialog.addEventListener("close", function () {
      tab.setAttribute("aria-expanded", "false");
      tab.focus();
    });
    // Clicking the dimmed area outside the panel closes it.
    dialog.addEventListener("click", function (e) {
      if (e.target === dialog) shut();
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
