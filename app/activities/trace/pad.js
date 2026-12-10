// Draws the tracing pad: the pale numeral with its dashed centre line, the bright part
// already traced, and the dot and arrow that show where the finger goes next.

import { GRID } from "./digits.js";
import { pathOf, pieceOf } from "./path.js";

const MARGIN = 2.5; // empty grid squares around the numeral
const ARROW = [1.8, 4.6]; // the arrow runs between these distances ahead of the dot

// A small open arrow head at the end of a line, pointing the way the line is going.
function arrowHead(line) {
  const [tipX, tipY] = line.at(-1);
  const [backX, backY] = line.at(-2);
  const length = Math.hypot(tipX - backX, tipY - backY) || 1;
  const [alongX, alongY] = [(tipX - backX) / length, (tipY - backY) / length];
  const wing = (side) =>
    `${+(tipX - alongX * 1.1 + side * alongY * 0.9).toFixed(2)} ${+(tipY - alongY * 1.1 - side * alongX * 0.9).toFixed(2)}`;
  return `M${wing(1)}L${+tipX.toFixed(2)} ${+tipY.toFixed(2)}L${wing(-1)}`;
}

// Fills the pad and returns the few things the engine needs to keep it up to date.
export function drawPad(pad, lines, glyph) {
  const whole = lines.map(pathOf).join("");
  const box = [-MARGIN, -MARGIN, GRID.width + 2 * MARGIN, GRID.height + 2 * MARGIN].join(" ");
  // A glyph is a numeral ("3") or the name of a kind of line ("slanting").
  const name = /^\d$/.test(glyph) ? `the number ${glyph}` : `a ${glyph} line`;
  pad.innerHTML = `
    <svg class="trace-svg" viewBox="${box}" role="img" aria-label="${name}">
      <path class="trace-guide" d="${whole}"/>
      <path class="trace-dash" d="${whole}"/>
      <path class="trace-ink" d=""/>
      <g class="trace-here">
        <path class="trace-arrow" d=""/>
        <circle class="trace-ring" r="1.1"/>
        <circle class="trace-dot" r="1.1"/>
      </g>
    </svg>`;
  const svg = pad.querySelector("svg");
  const ink = svg.querySelector(".trace-ink");
  const arrow = svg.querySelector(".trace-arrow");
  const circles = svg.querySelectorAll("circle");

  return {
    // Where a pointer event happened, in grid squares.
    place(event) {
      const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
      return [point.x, point.y];
    },

    // Shows how far the tracing has got: this many points of this stroke.
    show(stroke, passed) {
      const line = lines[stroke];
      const done = lines.slice(0, stroke).map(pathOf).join("");
      ink.setAttribute("d", done + (line ? pathOf(line.slice(0, passed)) : ""));
      svg.classList.toggle("is-done", !line);
      if (!line) return;
      const rest = line.slice(Math.max(passed - 1, 0));
      for (const circle of circles) {
        circle.setAttribute("cx", rest[0][0]);
        circle.setAttribute("cy", rest[0][1]);
      }
      const ahead = pieceOf(rest, ...ARROW);
      arrow.setAttribute("d", ahead ? pathOf(ahead) + arrowHead(ahead) : "");
    },
  };
}
