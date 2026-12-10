// Draws beads on a string, ten to a row. The colour changes after every ten,
// or after the first part when two parts are given. A mark puts a small arrow over one bead.

import { drawingEl, twoParts } from "./drawing.js";
import { PART_COLOURS } from "./colours.js";

const STEP = 20; // from one bead to the next
const ROW = 24;
const END = 8; // string showing at each end
const THREAD = "#8d6e63";
const FLAG = 18; // room above the marked row for its arrow
const MARK = "#f77f00";

function bead(cx, cy, colour) {
  if (!colour) return `<circle cx="${cx}" cy="${cy}" r="8" fill="#fff" stroke="#9aa5b1" stroke-width="2"/>`;
  return (
    `<circle cx="${cx}" cy="${cy}" r="9" fill="${colour}" stroke="rgb(0 0 0 / 0.25)"/>` +
    `<circle cx="${cx - 3}" cy="${cy - 3}" r="2.5" fill="#fff" opacity="0.55"/>`
  );
}

function thread(cy, length) {
  return (
    `<line x1="2" y1="${cy}" x2="${length - 2}" y2="${cy}" stroke="${THREAD}" stroke-width="2.5" stroke-linecap="round"/>` +
    `<circle cx="3" cy="${cy}" r="3" fill="${THREAD}"/><circle cx="${length - 3}" cy="${cy}" r="3" fill="${THREAD}"/>`
  );
}

// A small arrow pointing down at the bead whose top is at (cx, top).
const arrow = (cx, top) =>
  `<path d="M${cx},${top - 1} l-7,-8 h4 v-8 h6 v8 h4 Z" fill="${MARK}" stroke="#7a3300" stroke-width="1.5" stroke-linejoin="round"/>`;

// `value` is a number (0 to 100) or two parts such as [6, 3].
// With `of`, the places up to `of` that have no bead are drawn as empty rings.
// `mark` (optional) is the bead to point at, counting from 1 at the left end of the first row.
export function beadsEl(value, of = 0, mark) {
  const [first, second] = twoParts(value, 100);
  const total = first + second;
  const places = Math.max(total, Math.min(of, 100));
  const rows = Math.max(1, Math.ceil(places / 10));
  const columns = Math.min(10, Math.max(places, 3));
  // The marked bead (counting from 0) and its row. Rows from that one down move lower, to leave room for the arrow.
  const marked = Number.isInteger(mark) && mark >= 1 && mark <= places ? mark - 1 : -1;
  const markRow = marked < 0 ? rows : Math.floor(marked / 10);
  let body = "";
  for (let row = 0; row < rows; row += 1) {
    const inRow = Math.min(10, Math.max(places - row * 10, 3));
    const cy = ROW / 2 + row * ROW + (row >= markRow ? FLAG : 0);
    body += thread(cy, inRow * STEP + END * 2);
    for (let col = 0; col < 10 && row * 10 + col < places; col += 1) {
      const place = row * 10 + col;
      let colour = PART_COLOURS[second ? (place < first ? 0 : 1) : row % 2];
      if (place >= total) colour = null;
      body += bead(END + STEP / 2 + col * STEP, cy, colour);
      if (place === marked) body += arrow(END + STEP / 2 + col * STEP, cy - 9);
    }
  }
  const width = columns * STEP + END * 2;
  const empty = places - total;
  return drawingEl(
    "beads",
    {
      width,
      height: rows * ROW + (marked < 0 ? 0 : FLAG),
      maxWidth: width,
      label:
        (second ? `${first} and ${second} beads` : `${first} beads`) +
        (empty ? `, ${empty} empty` : "") +
        (marked < 0 ? "" : `, an arrow over one bead`),
    },
    body
  );
}
