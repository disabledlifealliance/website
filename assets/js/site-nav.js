// Main menu. The two groups are native <details>, so they work by keyboard and touch on their own.
// This file adds the phone Menu button, opening on mouse hover, and closing with Escape.
const navigation = document.querySelector(".site-nav");

if (navigation) {
  const header = navigation.closest(".site-header");
  const menuButton = header.querySelector(".menu-button");
  const groups = navigation.querySelectorAll(".nav-group");
  const phoneLayout = window.matchMedia("(max-width: 61.24rem)");
  let hoveredGroup;

  function setMenu(open) {
    header.classList.toggle("is-open", open);
    menuButton.setAttribute("aria-expanded", String(open));
  }

  function close(group) {
    group.open = false;
    if (hoveredGroup === group) hoveredGroup = undefined;
  }

  // Phones list every page, so both groups start open. On wide screens they are drop-downs,
  // and the shared name lets only one be open at a time.
  function applyLayout() {
    setMenu(false);
    hoveredGroup = undefined;
    for (const group of groups) {
      if (phoneLayout.matches) group.removeAttribute("name");
      else group.setAttribute("name", "main-navigation");
      group.open = phoneLayout.matches;
    }
  }

  applyLayout();
  phoneLayout.addEventListener("change", applyLayout);
  menuButton.addEventListener("click", () => setMenu(!header.classList.contains("is-open")));

  for (const group of groups) {
    const summary = group.querySelector("summary");

    group.addEventListener("pointerenter", (event) => {
      if (phoneLayout.matches || event.pointerType !== "mouse" || group.open) return;
      const focusedGroup = document.activeElement?.closest("details[open]");
      if (focusedGroup && focusedGroup !== group) return;
      group.open = true;
      hoveredGroup = group;
    });

    group.addEventListener("pointerleave", (event) => {
      if (event.pointerType === "mouse" && hoveredGroup === group && !group.contains(document.activeElement)) {
        close(group);
      }
    });

    group.addEventListener("focusout", (event) => {
      if (!phoneLayout.matches && !group.contains(event.relatedTarget) && !group.matches(":hover")) close(group);
    });

    // A click on a group that hover already opened keeps it open instead of closing it.
    summary.addEventListener("click", (event) => {
      if (hoveredGroup !== group) return;
      hoveredGroup = undefined;
      if (event.detail > 0) event.preventDefault();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || event.defaultPrevented) return;
    if (phoneLayout.matches) {
      if (!header.classList.contains("is-open")) return;
      if (navigation.contains(document.activeElement)) menuButton.focus();
      setMenu(false);
      return;
    }
    const focusedGroup = event.target.closest?.(".nav-group[open]");
    const group = focusedGroup || hoveredGroup;
    if (!group?.open) return;
    if (focusedGroup) group.querySelector("summary").focus();
    close(group);
  });

  document.addEventListener("pointerdown", (event) => {
    if (phoneLayout.matches || navigation.contains(event.target)) return;
    for (const group of groups) close(group);
  });
}
