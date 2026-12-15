// Draws the hand-made strike through "Death" in the bridge diagram on the home page.
// Without this file the word has an ordinary strikethrough.
const diagrams = document.querySelectorAll(".bridge svg");
const round = (value) => Math.round(value * 10) / 10;

function drawStrike(svg) {
  for (const old of svg.querySelectorAll(".bridge-strike")) old.remove();
  for (const word of svg.querySelectorAll(".bridge-struck")) {
    const line = word.parentNode;
    let start = 0;
    for (const node of line.childNodes) {
      if (node === word) break;
      start += node.textContent.length;
    }
    const first = line.getExtentOfChar(start);
    const last = line.getExtentOfChar(start + word.textContent.length - 1);
    const left = first.x;
    const right = last.x + last.width;
    const width = right - left;
    const height = first.height;
    if (!width) return;
    const middle = first.y + height * 0.56;
    const strokes = [
      [`M${round(left - width * 0.03)} ${round(middle + height * 0.07)} C${round(left + width * 0.3)} ${round(middle - height * 0.02)} ${round(left + width * 0.62)} ${round(middle + height * 0.06)} ${round(right + width * 0.03)} ${round(middle - height * 0.08)}`, height * 0.1],
      [`M${round(right + width * 0.02)} ${round(middle - height * 0.02)} C${round(left + width * 0.7)} ${round(middle + height * 0.03)} ${round(left + width * 0.35)} ${round(middle - height * 0.03)} ${round(left + width * 0.02)} ${round(middle + height * 0.1)}`, height * 0.065]
    ];
    for (const [shape, thickness] of strokes) {
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("class", "bridge-strike");
      path.setAttribute("d", shape);
      path.setAttribute("stroke-width", round(thickness));
      line.after(path);
    }
    svg.classList.add("is-drawn");
  }
}

if (diagrams.length) {
  // Only the drawing that fits the screen is visible, so wait until each one has a size.
  const observer = new ResizeObserver((entries) => {
    for (const entry of entries) if (entry.contentRect.width) drawStrike(entry.target);
  });
  document.fonts.ready.then(() => {
    for (const svg of diagrams) observer.observe(svg);
  });
}
