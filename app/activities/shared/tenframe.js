// Draws ten-frames: boxes in 2 rows of 5, filled with counters from the top left.
// Above 10 it draws more frames: full ones first, then the rest.

import { drawingEl, twoParts } from "./drawing.js";
import { PART_COLOURS } from "./colours.js";

const CELL = 20;
const FRAME_W = CELL * 5;
const FRAME_H = CELL * 2;
const GAP = 8;
const EDGE = 2; // room for the outline

function frame(x, y) {
  let lines = `<line x1="${x}" y1="${y + CELL}" x2="${x + FRAME_W}" y2="${y + CELL}"/>`;
  for (let col = 1; col < 5; col += 1) {
    lines += `<line x1="${x + col * CELL}" y1="${y}" x2="${x + col * CELL}" y2="${y + FRAME_H}"/>`;
  }
  return (
    `<rect x="${x}" y="${y}" width="${FRAME_W}" height="${FRAME_H}" rx="4" fill="#fff" stroke="#6b7a90" stroke-width="2.5"/>` +
    `<g stroke="#6b7a90" stroke-width="1.5">${lines}</g>`
  );
}

function counter(x, y, place, colour) {
  const cx = x + CELL / 2 + (place % 5) * CELL;
  const cy = y + CELL / 2 + Math.floor(place / 5) * CELL;
  return `<circle cx="${cx}" cy="${cy}" r="7" fill="${colour}"/>`;
}

// `value` is a number (0 to 100) or two parts such as [6, 4].
// `of` (optional) asks for enough frames to hold that many.
export function tenframeEl(value, of = 0) {
  const [first, second] = twoParts(value, 100);
  const total = first + second;
  const frames = Math.max(1, Math.ceil(Math.max(total, Math.min(of, 100)) / 10));
  const columns = frames > 3 ? 2 : 1;
  const rows = Math.ceil(frames / columns);
  let body = "";
  for (let f = 0; f < frames; f += 1) {
    const x = EDGE + (f % columns) * (FRAME_W + GAP);
    const y = EDGE + Math.floor(f / columns) * (FRAME_H + GAP);
    body += frame(x, y);
    for (let place = 0; place < 10 && f * 10 + place < total; place += 1) {
      body += counter(x, y, place, PART_COLOURS[f * 10 + place < first ? 0 : 1]);
    }
  }
  return drawingEl(
    "tenframe",
    {
      width: columns * FRAME_W + (columns - 1) * GAP + EDGE * 2,
      height: rows * FRAME_H + (rows - 1) * GAP + EDGE * 2,
      maxWidth: columns === 1 ? 170 : 320,
      label: second ? `${first} and ${second} on a ten-frame` : `${first} on a ten-frame`,
    },
    body
  );
}
