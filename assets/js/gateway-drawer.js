/*
  Innovation Gateway drawer: an orange "Gateway" tab that opens the real Gateway in a side panel.
  Design: Ben C's concept "disAbled Life Concept with Gateway Drawer", 15 December 2026, 12:51 PM.

  Use it by adding these two lines to a page (stylesheet in <head>, script before </body>):
    <link rel="stylesheet" href="/assets/css/gateway-drawer.css">
    <script src="/assets/js/gateway-drawer.js" defer></script>

  Optional settings, as attributes on the <script> tag:
    data-gateway-url="https://gateway.disabledlifealliance.com"   base address of the Gateway
  For local testing only (localhost or 127.0.0.1), the base can also be set in the browser console:
    localStorage.setItem("dla-gateway-url", "http://localhost:4311")
  To hide the drawer on a page, add data-gateway-drawer="off" to that page's <html> tag.

  How it behaves:
  - 768px wide and up: the tab (side tab on the right; a bottom bar on screens under 500px tall) is a button
    that opens a modal <dialog> about 90% of the window wide. The dialog holds one <iframe> showing the
    Gateway, created on first open (not at page load). "Expand" opens the full Gateway page in this tab.
  - Under 768px: no panel. The bar is a plain link to the Gateway.
  - Messages from the Gateway inside the frame are accepted only from the Gateway's own origin and only
    when event.data.source is "dla-gateway":
      { type: "ready", path: "/listings/x/?q=1" }  points Expand at that page
      { type: "close" }                          closes the panel (Escape pressed inside the frame)
  - While the panel is open, the same orange tab sits on the panel's left edge and closes it.
  - Native <dialog>: focus moves into the panel, Escape closes it, the page behind is inert,
    and focus returns to the tab on close. The CSS respects reduced motion.
*/
(function () {
  "use strict";
  var script = document.currentScript;
  var root = document.documentElement;
  if (root.getAttribute("data-gateway-drawer") === "off") return;

  var DEFAULT_BASE = "https://gateway.disabledlifealliance.com";
  function pickBase() {
    var b = (script && script.getAttribute("data-gateway-url")) || DEFAULT_BASE;
    if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
      try { var o = window.localStorage.getItem("dla-gateway-url"); if (o) b = o; } catch (e) { /* storage blocked */ }
    }
    return b.replace(/\/+$/, "");
  }
  var base = pickBase();
  var origin;
  try { origin = new URL(base).origin; } catch (e) { return; }
  var home = base + "/";

  var SVGNS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, text) {
    var node = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { node.setAttribute(k, attrs[k]); });
    if (text) node.textContent = text;
    return node;
  }
  function icon(cls, viewBox, paths, strokeWidth) {
    var s = document.createElementNS(SVGNS, "svg");
    s.setAttribute("class", cls); s.setAttribute("viewBox", viewBox); s.setAttribute("fill", "none");
    s.setAttribute("stroke", "currentColor"); s.setAttribute("stroke-width", strokeWidth || "1.8");
    s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false");
    paths.forEach(function (p) {
      var n = document.createElementNS(SVGNS, p[0]);
      Object.keys(p[1]).forEach(function (k) { n.setAttribute(k, p[1][k]); });
      s.appendChild(n);
    });
    return s;
  }
  // Four-square grid icon and chevrons, as in Ben C's design.
  function gridIcon() {
    return icon("gw-ico", "0 0 20 20", [
      ["rect", { x: "2.5", y: "2.5", width: "6", height: "6", rx: "1.2" }], ["rect", { x: "11.5", y: "2.5", width: "6", height: "6", rx: "1.2" }],
      ["rect", { x: "2.5", y: "11.5", width: "6", height: "6", rx: "1.2" }], ["rect", { x: "11.5", y: "11.5", width: "6", height: "6", rx: "1.2" }]
    ], "1.7");
  }
  function chevron() { return icon("gw-chev", "0 0 16 16", [["path", { d: "M10 3.5L5.5 8 10 12.5" }]], "2"); }
  function tabInner(node) {
    node.appendChild(gridIcon());
    node.appendChild(el("span", { "class": "gw-tab-label" }, "Gateway"));
    node.appendChild(chevron());
    return node;
  }

  function build() {
    if (typeof HTMLDialogElement === "undefined") return; // very old browsers: no drawer, nothing breaks

    // Phones: a plain link to the Gateway. Wider screens: a button that opens the panel.
    // Both exist; the CSS shows exactly one, so only one is ever in the tab order.
    var link = tabInner(el("a", { "class": "gw-tab gw-tab-link", href: home }));
    var tab = tabInner(el("button", { type: "button", "class": "gw-tab gw-tab-button", "aria-haspopup": "dialog", "aria-expanded": "false", "aria-controls": "gw-drawer" }));

    var dialog = el("dialog", { id: "gw-drawer", "class": "gw-drawer", "aria-labelledby": "gw-title" });
    var head = el("div", { "class": "gw-head" });
    head.appendChild(el("h2", { id: "gw-title", "class": "gw-title" }, "Innovation Gateway"));
    var actions = el("div", { "class": "gw-actions" });
    var expand = el("a", { "class": "gw-expand", href: home }, "Expand");
    expand.appendChild(icon("gw-expand-ico", "0 0 16 16", [["path", { d: "M6 3H3v10h10v-3M9 3h4v4M13 3L7 9" }]]));
    actions.appendChild(expand);
    var close = el("button", { type: "button", "class": "gw-close", "aria-label": "Close panel" });
    close.appendChild(icon("gw-close-ico", "0 0 16 16", [["path", { d: "M3.5 3.5l9 9M12.5 3.5l-9 9" }]]));
    actions.appendChild(close);
    head.appendChild(actions);
    dialog.appendChild(head);

    // The orange tab travels with the open panel, on its left edge, and closes it (Ben C's "travels with the
    // drawer" option). It is a button inside the dialog, because the page behind a modal dialog is inert.
    // In the focus order it comes after Expand and the round Close button and before the Gateway itself, so
    // the first focus on open is still Expand. Its name starts with an action and contains the visible label.
    var travel = tabInner(el("button", { type: "button", "class": "gw-tab gw-tab-travel", "aria-label": "Close Gateway" }));
    dialog.appendChild(travel);

    var body = el("div", { "class": "gw-body" });
    var fallback = el("p", { "class": "gw-loading" }, "Loading the Innovation Gateway. If it doesn't appear, ");
    var fallbackLink = el("a", { href: home }, "open the Gateway");
    fallback.appendChild(fallbackLink);
    fallback.appendChild(document.createTextNode("."));
    body.appendChild(fallback);
    dialog.appendChild(body);

    // A named landmark around the tab, so it is easy to find and not stray content outside the page regions.
    var nav = el("nav", { "class": "gw-nav", "aria-label": "Innovation Gateway" });
    nav.appendChild(link);
    nav.appendChild(tab);
    document.body.appendChild(nav);
    document.body.appendChild(dialog);
    root.classList.add("gw-has-tab");

    var frame = null;
    function ensureFrame() {
      if (frame) return;
      // clipboard-write lets the Gateway's "Share listing" copy button work inside the frame. Nothing else is allowed.
      frame = el("iframe", { "class": "gw-frame", title: "Innovation Gateway", allow: "clipboard-write", src: home });
      body.appendChild(frame);
    }

    function open() {
      ensureFrame();
      dialog.showModal();
      tab.setAttribute("aria-expanded", "true");
    }
    function shut() {
      if (dialog.open) dialog.close();
    }
    tab.addEventListener("click", open);
    close.addEventListener("click", shut);
    travel.addEventListener("click", shut);
    // Same breakpoint as the CSS: under 48em (768px) the panel is hidden and the phone link is shown.
    var phone = window.matchMedia("(max-width: 47.99em)");
    dialog.addEventListener("close", function () {
      tab.setAttribute("aria-expanded", "false");
      (phone.matches ? link : tab).focus();
    });
    // If the window narrows to phone size while the panel is open (a phone turned upright), the CSS hides
    // the panel, but a modal dialog would still make the whole page inert. Close it; focus goes to the link.
    function onPhoneChange() { if (phone.matches) shut(); }
    if (phone.addEventListener) phone.addEventListener("change", onPhoneChange);
    else if (phone.addListener) phone.addListener(onPhoneChange);
    // Clicking the dimmed area outside the panel closes it.
    dialog.addEventListener("click", function (e) {
      if (e.target === dialog) shut();
    });

    // Messages from the Gateway running inside the frame.
    window.addEventListener("message", function (e) {
      if (e.origin !== origin) return;
      if (!frame || e.source !== frame.contentWindow) return;
      var d = e.data;
      if (!d || typeof d !== "object" || d.source !== "dla-gateway") return;
      if (d.type === "ready") {
        var href = home;
        var p = d.path;
        if (typeof p === "string" && p.charAt(0) === "/" && p.charAt(1) !== "/" && p.charAt(1) !== "\\") {
          try { var u = new URL(base + p); if (u.origin === origin) href = u.href; } catch (err) { /* keep home */ }
        }
        expand.setAttribute("href", href);
        fallback.hidden = true; // the Gateway has loaded in the frame
      } else if (d.type === "close") {
        shut();
      }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
