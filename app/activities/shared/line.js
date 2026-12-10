// Draws one thick line on a faint square card: standing, sleeping, slanting or curved.

import { drawingEl } from "./drawing.js";
import { COLOURS } from "./colours.js";

// Each line as a path on a 100 x 100 square, kept well inside the card's edge.
const LINES = {
  standing: "M50 16 V84",
  sleeping: "M16 50 H84",
  slanting: "M20 80 L80 20",
  // One smooth wave: up over a hill, then down through a dip.
  curved: "M14 58 C26 16 44 16 50 50 S74 84 86 42",
};

// A thin darker edge round the line, so light colours (white, yellow) still show on the card.
const EDGES = { white: "#9aa5b1", yellow: "#d9a400" };

export function lineEl(kind, tint = "blue") {
  const name = LINES[kind] ? kind : "standing";
  const colour = COLOURS[tint] || COLOURS.blue;
  const edge = EDGES[tint] || "rgb(0 0 0 / 0.18)";
  const d = LINES[name];
  const body =
    `<rect x="2" y="2" width="96" height="96" rx="16" fill="#f6f8fc" stroke="#dfe5ee" stroke-width="2"/>` +
    `<g fill="none" stroke-linecap="round" stroke-linejoin="round">` +
    `<path d="${d}" stroke="${edge}" stroke-width="13"/>` +
    `<path d="${d}" stroke="${colour}" stroke-width="10"/>` +
    `</g>`;
  return drawingEl("line", { width: 100, height: 100, maxWidth: 90, label: `${name} line` }, body);
}
