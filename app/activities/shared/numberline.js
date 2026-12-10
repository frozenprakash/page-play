// Draws a number line: arrows at both ends, a tall labelled tick every `step`,
// small ticks between, and a bold arrow over each number in `mark` (not written,
// so the child works out which number it points at).
// The line and its numbers use the page's text colour, so they show on the dark page too.

import { drawingEl } from "./drawing.js";

const WIDTH = 340;
const HEIGHT = 68;
const SHOWN = 320; // px wide it is usually shown at; small ticks must stay apart at this size
const END = 26; // room at each end for the arrow heads
const LINE_Y = 34;
const MARK = "#ff006e";

const n = (v) => v.toFixed(1);
const tick = (x, half, width) =>
  `<line x1="${n(x)}" y1="${LINE_Y - half}" x2="${n(x)}" y2="${LINE_Y + half}" stroke-width="${width}"/>`;

// The gap between small ticks: every 1, or every 5 if ticks at every 1 would be too close.
function smallStep(step, pxPerUnit) {
  if (step > 10) return 0;
  if (step > 1 && pxPerUnit >= 2.5) return 1;
  if (step > 5 && step % 5 === 0) return 5;
  return 0;
}

// A bold arrow pointing down at x, standing above the line.
const arrow = (x) =>
  `<path d="M${n(x)},${LINE_Y - 4} l-10,-11 h6 v-14 h8 v14 h6 Z" fill="${MARK}" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/>`;

export function numberlineEl({ from = 0, to = 10, step = 1, mark = [] } = {}) {
  const low = Number(from) || 0;
  const high = Math.max(low + 1, Number(to) || 0);
  // Keep the number of labelled ticks sensible, whatever the data says.
  const every = Math.max(Number(step) || 1, (high - low) / 50);
  const x = (value) => END + ((value - low) / (high - low)) * (WIDTH - END * 2);
  const pxPerUnit = ((WIDTH - END * 2) / (high - low)) * (SHOWN / WIDTH);

  let ticks = "";
  const small = smallStep(every, pxPerUnit);
  if (small) {
    for (let v = low; v <= high; v += small) {
      // Every 5 gets a slightly longer tick, to help counting on.
      if ((v - low) % every !== 0) ticks += tick(x(v), small === 1 && v % 5 === 0 ? 6.5 : 3.5, 1.2);
    }
  }
  const labels = [];
  for (let v = low; v <= high + 1e-9; v += every) labels.push(Math.round(v * 100) / 100);
  // Numbers as big as fits between two labelled ticks, never bigger than 15.
  const gap = x(low + every) - x(low);
  const longest = Math.max(...labels.map((v) => String(v).length));
  const size = Math.max(8, Math.min(15, (gap - 3) / (longest * 0.6)));
  let words = "";
  for (const v of labels) {
    ticks += tick(x(v), 9, 2.5);
    words += `<text x="${n(x(v))}" y="${LINE_Y + 22}">${v}</text>`;
  }

  const line =
    `<line x1="10" y1="${LINE_Y}" x2="${WIDTH - 10}" y2="${LINE_Y}" stroke-width="2.5"/>` +
    `<path d="M2,${LINE_Y} l12,-7 v14 Z M${WIDTH - 2},${LINE_Y} l-12,-7 v14 Z" fill="currentColor"/>`;
  const marks = [].concat(mark).map(Number).filter((v) => v >= low && v <= high).map((v) => arrow(x(v))).join("");
  const body =
    `<g stroke="currentColor" stroke-linecap="round">${line}${ticks}</g>` +
    `<g fill="currentColor" font-size="${n(size)}" font-weight="700" text-anchor="middle" dominant-baseline="central">${words}</g>` +
    marks;
  const label = `A number line from ${low} to ${high}` + (marks ? ", with an arrow" : "");
  return drawingEl("numberline", { width: WIDTH, height: HEIGHT, maxWidth: WIDTH, label }, body);
}
