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
  - The tab is a button that opens a modal <dialog>. The dialog holds one <iframe> showing the Gateway,
    created on first open (not at page load). "Expand" opens the full Gateway page in this tab.
  - 768px wide and up (and at least 500px tall): a side tab on the right; the panel is about 90% of the
    window wide and slides in from the right.
  - Phones (under 768px wide) and short screens (under 500px tall): a bar on the bottom edge with a handle;
    the panel is a sheet that slides up. The bar can be tapped, or dragged up; the bar on the open sheet
    can be tapped, or dragged down. Dragging is an extra: every action also works with a tap, the keyboard
    and a screen reader (WCAG 2.5.7).
  - Closing slides the panel back the way it came, at the opening speed. With motion turned off on the
    device there are no slides.
  - Messages from the Gateway inside the frame are accepted only from the Gateway's own origin and only
    when event.data.source is "dla-gateway":
      { type: "ready", path: "/listings/x/?q=1" }  points Expand at that page
      { type: "close" }                          closes the panel (Escape pressed inside the frame)
  - While the panel is open, the same orange tab sits on the panel's left edge and closes it.
  - The panel's title, "Innovation Gateway", is a link: it brings the panel back to the Gateway's home page
    from wherever the visitor is inside it. Opened in a new tab or window, it goes to the full Gateway.
  - Native <dialog>: focus moves into the panel, Escape closes it, the page behind is inert,
    and focus returns to the tab, or to the link that opened it, on close. The CSS respects reduced motion.
  - A link with the data-gateway-open attribute, such as "Explore the Gateway" in the menu, opens the same
    panel. Its href is the full Gateway, so it still reaches the listings if the drawer can't run.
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
    node.appendChild(el("span", { "class": "gw-grip", "aria-hidden": "true" })); // the handle; shown on the bottom bar only
    node.appendChild(gridIcon());
    node.appendChild(el("span", { "class": "gw-tab-label" }, "Gateway"));
    node.appendChild(chevron());
    return node;
  }

  function build() {
    if (typeof HTMLDialogElement === "undefined") return; // very old browsers: no drawer, nothing breaks

    var tab = tabInner(el("button", { type: "button", "class": "gw-tab gw-tab-button", "aria-haspopup": "dialog", "aria-expanded": "false", "aria-controls": "gw-drawer" }));

    // The panel is named by its own label, not by the title, because the title holds the home link below
    // and the panel's name should stay "Innovation Gateway".
    var dialog = el("dialog", { id: "gw-drawer", "class": "gw-drawer", "aria-label": "Innovation Gateway" });
    var head = el("div", { "class": "gw-head" });
    // The title is the way back to the Gateway's home page (a Gateway member's request, 18 December 2026:
    // people reach for the top left to start again). Its name starts with its visible words (WCAG 2.5.3).
    var title = el("h2", { id: "gw-title", "class": "gw-title" });
    var homeLink = el("a", { "class": "gw-home", href: home, "aria-label": "Innovation Gateway home" }, "Innovation Gateway");
    title.appendChild(homeLink);
    head.appendChild(title);
    var actions = el("div", { "class": "gw-actions" });
    // autofocus keeps Expand as the first focus when the panel opens, now that the title link comes before it.
    var expand = el("a", { "class": "gw-expand", href: home, autofocus: "" }, "Expand");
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

    // The title link shows the Gateway's home page in the panel. The Gateway is on another address, so the
    // website can't ask it to change page; it loads the home page in the frame instead. The page the visitor
    // was on stays in the browser's history, so Back returns to it. With Command, Control, Shift or Alt the
    // link is left alone and opens the full Gateway in a new tab or window.
    homeLink.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if (!frame) { ensureFrame(); return; }
      frame.src = home;
    });

    // ---- Motion. One state class at a time on the dialog; the CSS holds the animations. ----
    var ANIMS = { "gw-opening": ["gw-in-right", "gw-in-up"], "gw-closing": ["gw-out-right", "gw-out-down"], "gw-settling": ["gw-settle"] };
    var STATES = ["gw-opening", "gw-closing", "gw-settling", "gw-dragging"];
    var cancelRun = null; // stops the wait for the current animation, without its "done" step
    var closing = false;
    function clearStates() { STATES.forEach(function (c) { dialog.classList.remove(c); }); }
    // Adds the class, waits for its animation to end, then runs done() and removes the class.
    // With motion turned off there is no animation, so done() runs at once.
    function run(cls, done) {
      if (cancelRun) cancelRun();
      clearStates();
      dialog.classList.add(cls);
      var finished = false, timer = 0;
      function stop() { finished = true; window.clearTimeout(timer); dialog.removeEventListener("animationend", onEnd); dialog.removeEventListener("animationcancel", onEnd); cancelRun = null; }
      function finish() {
        if (finished) return;
        stop();
        if (done) done(); // closes the dialog before the class goes, so the panel never jumps back
        dialog.classList.remove(cls);
        dialog.style.removeProperty("--gw-drag-y");
      }
      function onEnd(e) { if (e.target === dialog && ANIMS[cls].indexOf(e.animationName) !== -1) finish(); }
      cancelRun = stop;
      var name = window.getComputedStyle(dialog).animationName;
      if (!name || name === "none") { finish(); return; }
      dialog.addEventListener("animationend", onEnd);
      dialog.addEventListener("animationcancel", onEnd);
      timer = window.setTimeout(finish, 700); // safety net: never leave the panel half open
    }

    var opener = tab; // where focus goes when the panel closes
    // Expand is where focus starts, as it was before the title became a link. autofocus above asks for that;
    // this makes sure of it in browsers that would pick the first link instead.
    function focusExpand() { if (document.activeElement !== expand) expand.focus({ preventScroll: true }); }
    function open(from) {
      if (dialog.open) return;
      opener = from || tab;
      ensureFrame();
      dialog.showModal();
      focusExpand();
      tab.setAttribute("aria-expanded", "true");
      run("gw-opening");
    }
    function closeNow() { closing = false; if (dialog.open) dialog.close(); }
    function shut() {
      if (!dialog.open || closing) return;
      closing = true;
      run("gw-closing", closeNow);
    }
    var skipClick = false; // the click that can follow a drag is not a tap
    tab.addEventListener("click", function () { if (skipClick) { skipClick = false; return; } open(); });
    close.addEventListener("click", shut);
    travel.addEventListener("click", function () { if (skipClick) { skipClick = false; return; } shut(); });
    // One Escape closes one thing: keep the key from also folding the phone menu behind the panel.
    dialog.addEventListener("keydown", function (e) { if (e.key === "Escape") e.stopPropagation(); });
    // Escape: slide closed, like the buttons. (If the browser closes the dialog itself, "close" below tidies up.)
    dialog.addEventListener("cancel", function (e) { e.preventDefault(); shut(); });
    dialog.addEventListener("close", function () {
      if (dialog.open) return; // a late event from an earlier close; the panel has been opened again since
      if (cancelRun) cancelRun();
      clearStates();
      dialog.style.removeProperty("--gw-drag-y");
      closing = false;
      tab.setAttribute("aria-expanded", "false");
      (opener.getClientRects().length ? opener : tab).focus(); // the menu may have folded away since
      opener = tab;
    });
    // Clicking the dimmed area outside the panel closes it.
    dialog.addEventListener("click", function (e) {
      if (e.target === dialog) shut();
    });

    // Links on the page that open the panel. They act as buttons here, so they are announced as buttons and
    // answer to Space as well as Enter. Opening one in a new tab (Command, Control, Shift) still works.
    document.querySelectorAll("a[data-gateway-open]").forEach(function (link) {
      link.setAttribute("role", "button");
      link.setAttribute("aria-haspopup", "dialog");
      link.addEventListener("click", function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        open(link);
      });
      link.addEventListener("keydown", function (e) {
        if (e.key !== " ") return;
        e.preventDefault(); // Space would scroll the page
        if (!e.repeat) open(link);
      });
    });

    // ---- Dragging the bottom bar (same screens as the CSS bottom bar). ----
    // Drag the page's bar up to pull the sheet open; drag the bar on the open sheet down to push it shut.
    // The sheet follows the finger and, on release, slides to whichever end the drag was heading for.
    var bottomBar = window.matchMedia("(max-width: 47.99em), (max-height: 31.24em)");
    var drag = null;
    function restY() { return Math.max(0, dialog.offsetHeight - tab.offsetHeight); } // closed: only the bar showing
    function onDragMove(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dy = e.clientY - drag.y0;
      if (!drag.active) {
        if (drag.opening ? dy > -8 : dy < 8) return; // not a drag yet; it may still be a tap
        drag.active = true;
        if (cancelRun) cancelRun();
        clearStates();
        dialog.style.setProperty("--gw-drag-y", drag.opening ? "100%" : "0px");
        dialog.classList.add("gw-dragging");
        if (drag.opening) {
          ensureFrame();
          dialog.showModal();
          focusExpand();
          tab.setAttribute("aria-expanded", "true");
        }
        drag.rest = restY();
      }
      var y = Math.min(drag.rest, Math.max(0, (drag.opening ? drag.rest : 0) + dy));
      var dt = e.timeStamp - drag.t;
      if (dt > 0) drag.v = (e.clientY - drag.lastY) / dt; // pixels per millisecond; up is negative
      drag.lastY = e.clientY; drag.t = e.timeStamp; drag.y = y;
      dialog.style.setProperty("--gw-drag-y", y + "px");
      if (e.cancelable) e.preventDefault();
    }
    function onDragEnd(e) {
      if (!drag || e.pointerId !== drag.id) return;
      window.removeEventListener("pointermove", onDragMove, true);
      window.removeEventListener("pointerup", onDragEnd, true);
      window.removeEventListener("pointercancel", onDragEnd, true);
      var d = drag; drag = null;
      if (!d.active) return; // a tap: the click handlers above do the work
      skipClick = true;
      window.setTimeout(function () { skipClick = false; }, 350);
      var part = d.rest ? d.y / d.rest : 0; // 0 = fully open, 1 = closed
      var toOpen;
      if (e.type !== "pointercancel" && Math.abs(d.v) > 0.4) toOpen = d.v < 0; // a flick decides
      else toOpen = d.opening ? part < 0.85 : part < 0.25;
      if (toOpen) run("gw-settling");
      else { closing = true; run("gw-closing", closeNow); }
    }
    function dragFrom(handle, opening) {
      handle.addEventListener("pointerdown", function (e) {
        if (drag || !bottomBar.matches || e.button > 0) return;
        if (opening ? dialog.open : closing) return;
        drag = { id: e.pointerId, opening: opening, active: false, y0: e.clientY, lastY: e.clientY, t: e.timeStamp, v: 0, y: 0, rest: 0 };
        window.addEventListener("pointermove", onDragMove, true);
        window.addEventListener("pointerup", onDragEnd, true);
        window.addEventListener("pointercancel", onDragEnd, true);
      });
    }
    if (window.PointerEvent) { dragFrom(tab, true); dragFrom(travel, false); }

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
