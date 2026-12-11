/*
  Sends a plain HTML form to HubSpot with no API key, using HubSpot's public form-submission
  endpoint: https://developers.hubspot.com/docs/api-reference/legacy/marketing/forms/v3-legacy/submit-data-unauthenticated

  How to use:
  1. In HubSpot, create a form with the same fields (for example email, firstname, lastname, message).
     Note its Portal ID and Form ID (both shown in the form's embed code).
  2. On the page, add data-hubspot-portal and data-hubspot-form to the <form>, and give every input
     a name that matches the HubSpot field's internal name exactly.
  3. Include an element with class "form-status" (role="status") inside the form for messages.
  4. Load this script once per page: <script src="/assets/js/hubspot-form.js" defer></script>

  A hidden "website" field catches spam bots. Real visitors never see it.
  The Portal and Form IDs are public by design. Never put a HubSpot private app token in this site.
*/
(function () {
  "use strict";
  var ENDPOINT = "https://api.hsforms.com/submissions/v3/integration/submit/";

  function cookie(name) {
    var m = document.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
    return m ? decodeURIComponent(m[1]) : null;
  }

  function setStatus(box, state, message) {
    if (!box) return;
    box.setAttribute("data-state", state);
    box.textContent = message;
  }

  function wire(form) {
    var portal = form.getAttribute("data-hubspot-portal");
    var formId = form.getAttribute("data-hubspot-form");
    var box = form.querySelector(".form-status");
    var submit = form.querySelector('[type="submit"]');
    var reviewOnly = form.hasAttribute("data-review-only");
    if (!portal || !formId) return;

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return; // browser shows which field needs fixing

      if (reviewOnly) {
        form.reset();
        setStatus(box, "success", "Test complete. No message was sent.");
        if (box) { box.setAttribute("tabindex", "-1"); box.focus(); }
        return;
      }

      var trap = form.querySelector('[name="website"]');
      if (trap && trap.value) { setStatus(box, "success", "Thank you. We've received your message."); form.reset(); return; }

      var fields = [];
      var consent = null;
      Array.prototype.forEach.call(form.elements, function (input) {
        if (!input.name || input.name === "website" || input.disabled) return;
        if (input.type === "submit" || input.type === "button") return;
        if (input.name === "consent") { consent = input.checked; return; }
        if ((input.type === "checkbox" || input.type === "radio") && !input.checked) return;
        fields.push({ objectTypeId: "0-1", name: input.name, value: input.value.trim() });
      });

      var body = {
        fields: fields,
        context: { pageUri: location.href, pageName: document.title }
      };
      var hutk = cookie("hubspotutk");
      if (hutk) body.context.hutk = hutk;
      if (consent !== null) {
        body.legalConsentOptions = { consent: { consentToProcess: consent, text: (form.getAttribute("data-consent-text") || "I agree to allow disAbled Life Alliance to store and process my personal data.") } };
      }

      if (submit) submit.disabled = true;
      setStatus(box, "pending", "Sending…");

      fetch(ENDPOINT + encodeURIComponent(portal) + "/" + encodeURIComponent(formId), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      }).then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        setStatus(box, "success", form.getAttribute("data-success") || "Thank you. We've received your message.");
        form.reset();
      }).catch(function () {
        setStatus(box, "error", "Sorry, that didn't go through. Please check your connection and try again in a few minutes.");
      }).then(function () {
        if (submit) submit.disabled = false;
        if (box) { box.setAttribute("tabindex", "-1"); box.focus(); }
      });
    });
    if (reviewOnly && submit) submit.disabled = false;
  }

  function init() { Array.prototype.forEach.call(document.querySelectorAll("form[data-hubspot-portal]"), wire); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
