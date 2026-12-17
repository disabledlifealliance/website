// Opens the Foundation page's capital diagram at full size in a dialog.
// The dialog shows a copy of the wide drawing, made the first time it is opened.
const openButton = document.querySelector("[data-diagram-open]");
const dialog = document.querySelector(".diagram-dialog");

if (openButton && dialog?.showModal) {
  const body = dialog.querySelector(".diagram-dialog-body");

  // Ids must be unique on the page, so the copy's ids, and everything that points to them, get an ending.
  function copyDrawing() {
    const copy = document.querySelector(".flow-wide").cloneNode(true);
    const ids = [...copy.querySelectorAll("[id]")].map((element) => element.id);
    for (const element of [copy, ...copy.querySelectorAll("*")]) {
      for (const attribute of element.attributes) {
        if (attribute.name === "id") attribute.value += "-full";
        else if (attribute.name === "aria-labelledby" || attribute.name === "aria-describedby") attribute.value = attribute.value.split(" ").map((id) => `${id}-full`).join(" ");
        else for (const id of ids) attribute.value = attribute.value.replace(`url(#${id})`, `url(#${id}-full)`);
      }
    }
    copy.setAttribute("class", "flow-full");
    body.append(copy);
  }

  openButton.hidden = false;
  openButton.addEventListener("click", () => {
    if (!body.firstElementChild) copyDrawing();
    dialog.showModal();
  });
  dialog.querySelector("[data-diagram-close]").addEventListener("click", () => dialog.close());
  // A click on the dimmed area around the dialog closes it. Escape works on its own.
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}
