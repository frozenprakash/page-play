// Draws a route: a square grid with one path along its lines, starting at the
// bottom-left corner and taking one cell per step (R, L, U, D). A dot marks the
// end of every step so the steps can be counted, and an arrow head shows where
// the path ends. Optional pictures stand just before the start and just past the end.

import { drawingEl, esc } from "./drawing.js";
import { pictureUrl } from "../../core/pictures.js";
import { COLOURS } from "./colours.js";

const CELL = 20;
const MOVES = { R: [1, 0], L: [-1, 0], U: [0, 1], D: [0, -1] };
const PIC = CELL * 1.2; // a from/to picture
const AHEAD = CELL * 0.85; // how far a picture stands from its end of the path
const ARROW = CELL * 0.55; // arrow head length
const MOST_PX = 44; // a small grid must not be drawn huge: at most this many px a cell

const size = (n, most) => Math.max(1, Math.min(most, Math.round(Number(n) || 1)));

// The corners the path visits, in grid units with y counting up from the bottom.
function corners(path) {
  const points = [[0, 0]];
  for (const letter of String(path || "").toUpperCase()) {
    const move = MOVES[letter];
    if (!move) continue;
    const [x, y] = points[points.length - 1];
    points.push([x + move[0], y + move[1]]);
  }
  return points;
}

export function routeEl(spec = {}) {
  const cols = size(spec.cols, 8);
  const rows = size(spec.rows, 8);
  const colour = COLOURS[spec.tint] || COLOURS.red;
  const points = corners(spec.path);
  const steps = points.length - 1;
  // From grid units to drawing units (y flipped, so "up" goes up the page).
  const at = ([x, y]) => [x * CELL, (rows - y) * CELL];
  const xy = points.map(at);
  const dir = (a, b) => [Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1])];

  // Everything drawn, as boxes, to find how much room the drawing needs round the grid.
  const boxes = [[0, 0, cols * CELL, rows * CELL]];
  const pictures = [];
  const placePicture = (name, [x, y], [dx, dy]) => {
    const cx = x + dx * AHEAD;
    const cy = y + dy * AHEAD;
    pictures.push(`<image href="${esc(pictureUrl(name))}" x="${(cx - PIC / 2).toFixed(1)}" y="${(cy - PIC / 2).toFixed(1)}" width="${PIC.toFixed(1)}" height="${PIC.toFixed(1)}"/>`);
    boxes.push([cx - PIC / 2, cy - PIC / 2, cx + PIC / 2, cy + PIC / 2]);
  };
  // `from` stands behind the first step; with no steps, down-left of the corner.
  const first = steps ? dir(xy[1], xy[0]) : [-0.7, 0.7];
  if (spec.from) placePicture(spec.from, xy[0], first);
  if (spec.to && steps) placePicture(spec.to, xy[steps], dir(xy[steps - 1], xy[steps]));
  for (const [x, y] of xy) boxes.push([x - CELL / 2, y - CELL / 2, x + CELL / 2, y + CELL / 2]);

  // Thin grey grid on a white card.
  let grid = `<rect x="0" y="0" width="${cols * CELL}" height="${rows * CELL}" fill="#fff" stroke="#9aa7b8" stroke-width="1.4"/>`;
  for (let c = 1; c < cols; c += 1) grid += `<line x1="${c * CELL}" y1="0" x2="${c * CELL}" y2="${rows * CELL}"/>`;
  for (let r = 1; r < rows; r += 1) grid += `<line x1="0" y1="${r * CELL}" x2="${cols * CELL}" y2="${r * CELL}"/>`;
  grid = `<g stroke="#c4cdd9" stroke-width="1">${grid}</g>`;

  let path = "";
  if (steps) {
    // The line stops short of the end, where the arrow head's tip lands exactly on the corner.
    const [ex, ey] = xy[steps];
    const [dx, dy] = dir(xy[steps - 1], xy[steps]);
    const line = xy.slice(0, -1).concat([[ex - dx * ARROW * 0.6, ey - dy * ARROW * 0.6]]);
    path += `<polyline points="${line.map((p) => p.join(",")).join(" ")}" fill="none" stroke="${colour}" stroke-width="${CELL * 0.26}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const back = [ex - dx * ARROW, ey - dy * ARROW];
    const side = [-dy * ARROW * 0.62, dx * ARROW * 0.62];
    const head = [[ex, ey], [back[0] + side[0], back[1] + side[1]], [back[0] - side[0], back[1] - side[1]]];
    path += `<polygon points="${head.map((p) => p.map((n) => n.toFixed(1)).join(",")).join(" ")}" fill="${colour}" stroke="${colour}" stroke-width="1.5" stroke-linejoin="round"/>`;
  }
  // A ring marks the start; a dot marks the end of each step except the last, which has the arrow.
  const dot = ([x, y], r, fill) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${colour}" stroke-width="${CELL * 0.09}"/>`;
  let joints = dot(xy[0], CELL * 0.2, "#fff");
  for (let i = 1; i < steps; i += 1) joints += dot(xy[i], CELL * 0.17, "#fff");

  const pad = 2;
  const left = Math.min(...boxes.map((b) => b[0])) - pad;
  const top = Math.min(...boxes.map((b) => b[1])) - pad;
  const width = Math.max(...boxes.map((b) => b[2])) + pad - left;
  const height = Math.max(...boxes.map((b) => b[3])) + pad - top;
  const body = `<g transform="translate(${(-left).toFixed(1)} ${(-top).toFixed(1)})">${grid}${path}${joints}${pictures.join("")}</g>`;
  const label = `a path of ${steps} steps${spec.from ? ` from ${spec.from}` : ""}${spec.to ? ` to ${spec.to}` : ""}`;
  return drawingEl("route", { width, height, maxWidth: Math.min(width * (MOST_PX / CELL), 320), label }, body);
}
