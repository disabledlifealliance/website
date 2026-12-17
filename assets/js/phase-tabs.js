// Turns the Alliance page's list of phases into tabs: choose a phase on the left, read about it on the right.
// Without this file all four phases are shown one after another.
for (const phases of document.querySelectorAll("[data-phases]")) {
  const list = phases.querySelector(".phase-list");
  const tabs = [...list.querySelectorAll(".phase-tab")];

  function select(chosen) {
    for (const tab of tabs) {
      const isChosen = tab === chosen;
      tab.setAttribute("aria-selected", String(isChosen));
      tab.tabIndex = isChosen ? 0 : -1;
      document.getElementById(tab.getAttribute("aria-controls")).hidden = !isChosen;
    }
  }

  list.setAttribute("role", "tablist");
  list.setAttribute("aria-label", list.dataset.label);
  list.setAttribute("aria-orientation", "vertical");
  tabs.forEach((tab, index) => {
    const panel = document.getElementById(tab.getAttribute("aria-controls"));
    tab.setAttribute("role", "tab");
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tab.id);
    panel.tabIndex = 0;

    tab.addEventListener("click", () => select(tab));
    tab.addEventListener("keydown", (event) => {
      let next;
      if (event.key === "ArrowDown" || event.key === "ArrowRight") next = (index + 1) % tabs.length;
      else if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = tabs.length - 1;
      else return;
      event.preventDefault();
      select(tabs[next]);
      tabs[next].focus();
    });
  });

  select(tabs[0]);
  phases.classList.add("is-tabs");
  list.hidden = false;
}
