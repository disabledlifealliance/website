// Runs the filter buttons and the Cards / List switch on the News page.
// Without this file every article is listed as cards and the buttons stay hidden.
const controls = document.querySelector("[data-news-controls]");

if (controls) {
  const list = document.querySelector(".news-list");
  const articles = [...list.children];
  const count = controls.querySelector('[role="status"]');
  const filters = [...controls.querySelectorAll("[data-filter]")];
  const views = [...controls.querySelectorAll("[data-view]")];

  function press(buttons, chosen) {
    for (const button of buttons) button.setAttribute("aria-pressed", String(button === chosen));
  }

  function showType(button) {
    const type = button.dataset.filter;
    press(filters, button);
    for (const article of articles) article.hidden = type !== "all" && article.dataset.type !== type;
    const shown = articles.filter((article) => !article.hidden).length;
    count.textContent = type === "all" ? `Showing all ${shown} articles.` : `Showing ${shown} of ${articles.length} articles.`;
  }

  function showView(button) {
    press(views, button);
    list.classList.toggle("is-list", button.dataset.view === "list");
  }

  // Remember Cards or List for the next visit. Some browsers block storage, and that's fine.
  function remember(view) {
    try { localStorage.setItem("news-view", view); } catch { /* not saved */ }
  }
  function remembered() {
    try { return localStorage.getItem("news-view"); } catch { return null; }
  }

  for (const button of filters) button.addEventListener("click", () => showType(button));
  for (const button of views) {
    button.addEventListener("click", () => {
      showView(button);
      remember(button.dataset.view);
    });
  }

  showType(filters[0]);
  showView(views.find((button) => button.dataset.view === remembered()) || views[0]);
  controls.hidden = false;
}
