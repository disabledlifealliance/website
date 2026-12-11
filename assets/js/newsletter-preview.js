// This demo uses only local form validation and does not store or transmit entries.
const newsletter = document.querySelector("[data-newsletter-preview]");

if (newsletter) {
  const submit = newsletter.querySelector('[type="submit"]');
  const status = newsletter.querySelector('[role="status"]');
  newsletter.addEventListener("input", () => {
    status.textContent = "";
  });
  newsletter.addEventListener("submit", (event) => {
    event.preventDefault();
    newsletter.reset();
    status.textContent = "Thanks. Your test signup is complete.";
  });
  document.querySelector("[data-newsletter-inactive]").hidden = true;
  submit.disabled = false;
}
