// Native details stays operable by keyboard and touch. Mouse hover is an enhancement.
const navigation = document.querySelector(".site-nav");

if (navigation) {
  const groups = navigation.querySelectorAll(".nav-group");
  let hoveredGroup;

  function close(group) {
    group.open = false;
    if (hoveredGroup === group) hoveredGroup = undefined;
  }

  for (const group of groups) {
    const summary = group.querySelector("summary");

    group.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "mouse" || group.open) return;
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
      if (!group.contains(event.relatedTarget) && !group.matches(":hover")) close(group);
    });

    summary.addEventListener("click", () => {
      if (hoveredGroup === group) hoveredGroup = undefined;
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || event.defaultPrevented) return;
    const focusedGroup = event.target.closest?.(".nav-group[open]");
    const group = focusedGroup || hoveredGroup;
    if (!group?.open) return;
    if (focusedGroup) group.querySelector("summary").focus();
    close(group);
  });

  document.addEventListener("pointerdown", (event) => {
    if (navigation.contains(event.target)) return;
    for (const group of groups) close(group);
  });
}
