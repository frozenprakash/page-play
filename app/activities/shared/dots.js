// Draws a number of dots (0 to 10) in dice-like patterns, as a small SVG.

// Positions on a 3 x 3 grid: [column, row].
const PATTERNS = {
  0: [],
  1: [[1, 1]],
  2: [[0, 0], [2, 2]],
  3: [[0, 0], [1, 1], [2, 2]],
  4: [[0, 0], [2, 0], [0, 2], [2, 2]],
  5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]],
  6: [[0, 0], [0, 1], [0, 2], [2, 0], [2, 1], [2, 2]],
  7: [[0, 0], [0, 1], [0, 2], [1, 1], [2, 0], [2, 1], [2, 2]],
  8: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1], [2, 2]],
  9: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]],
};
const CELL = 26;
const SIZE = 90;

function block(count, offsetX, colour) {
  const circles = PATTERNS[count]
    .map(([col, row]) => `<circle cx="${offsetX + 19 + col * CELL}" cy="${19 + row * CELL}" r="9" fill="${colour}"/>`)
    .join("");
  const frame = `<rect x="${offsetX + 3}" y="3" width="${SIZE - 6}" height="${SIZE - 6}" rx="14" fill="#fff" stroke="#c9d3e0" stroke-width="3"/>`;
  return frame + circles;
}

export function dotsEl(count, colour = "#e63946") {
  const total = Math.max(0, Math.min(10, count));
  const two = total > 9;
  const width = two ? SIZE * 2 + 6 : SIZE;
  const body = two ? block(5, 0, colour) + block(total - 5, SIZE + 6, colour) : block(total, 0, colour);
  const holder = document.createElement("span");
  holder.className = "dots";
  holder.innerHTML = `<svg viewBox="0 0 ${width} ${SIZE}" role="img" aria-label="${total} dots">${body}</svg>`;
  return holder;
}
