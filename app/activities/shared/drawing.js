// Wraps SVG markup in a holder element. The viewBox lets the drawing shrink
// to whatever box it is put in; `maxWidth` is how wide it may grow, in px.

export function esc(text) {
  return String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}

export function drawingEl(kind, { width, height, maxWidth, label }, body) {
  const holder = document.createElement("span");
  holder.className = `drawn ${kind}`;
  holder.style.setProperty("--w", `${Math.round(maxWidth)}px`);
  holder.innerHTML = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(label)}">${body}</svg>`;
  return holder;
}

// A number, or two parts such as [6, 4], as a list of two whole numbers.
export function twoParts(value, most) {
  const [first = 0, second = 0] = [].concat(value).map((n) => Math.max(0, Math.round(Number(n) || 0)));
  const a = Math.min(first, most);
  return [a, Math.min(second, most - a)];
}
