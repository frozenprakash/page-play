// Draws a picture in the middle with pictures on its sides, and a cross of arrows
// with N, E, S and W at the ends (N on top), for "what is to the north of the girl?".
// Only the sides given get a picture; the four letters are always there.
// The cross and letters use the page's text colour, so they show on the dark page too.

import { drawingEl, esc } from "./drawing.js";
import { pictureUrl } from "../../core/pictures.js";

const SIZE = 320;
const MID = SIZE / 2;
const CENTRE = 84; // the middle picture
const SIDE = 60; // each side picture
const REACH = 88; // from the middle to the middle of a side picture
const LETTER = 146; // from the middle to a letter
const NORTH = "#e63946";

const image = (name, cx, cy, size) =>
  `<image href="${esc(pictureUrl(name))}" x="${cx - size / 2}" y="${cy - size / 2}" width="${size}" height="${size}"/>`;

// Each side: which way it lies from the middle, and its letter.
const SIDES = [
  { key: "north", letter: "N", dx: 0, dy: -1 },
  { key: "east", letter: "E", dx: 1, dy: 0 },
  { key: "south", letter: "S", dx: 0, dy: 1 },
  { key: "west", letter: "W", dx: -1, dy: 0 },
];

// One arm of the cross: a thin line out from the middle picture, with an arrow head near the letter.
// It starts at the picture's edge, so it does not show through the picture.
function arm({ dx, dy }) {
  const start = CENTRE / 2 - 4;
  const tip = LETTER - 16;
  const [x, y] = [MID + dx * tip, MID + dy * tip];
  // The arrow head's two back corners, beside the line.
  const back = (s) => `${MID + dx * (tip - 11) + dy * 6 * s},${MID + dy * (tip - 11) - dx * 6 * s}`;
  return (
    `<line x1="${MID + dx * start}" y1="${MID + dy * start}" x2="${x}" y2="${y}" stroke="currentColor" stroke-width="2.5"/>` +
    `<polygon points="${x},${y} ${back(1)} ${back(-1)}" fill="currentColor"/>`
  );
}

export function compassEl(spec = {}) {
  let cross = "";
  let pictures = "";
  let letters = "";
  const around = [];
  for (const side of SIDES) {
    cross += arm(side);
    const colour = side.letter === "N" ? NORTH : "currentColor";
    letters +=
      `<text x="${MID + side.dx * LETTER}" y="${MID + side.dy * LETTER}" fill="${colour}" font-size="26" font-weight="800" ` +
      `text-anchor="middle" dominant-baseline="central">${side.letter}</text>`;
    if (spec[side.key]) {
      pictures += image(spec[side.key], MID + side.dx * REACH, MID + side.dy * REACH, SIDE);
      around.push(`${spec[side.key]} to the ${side.key}`);
    }
  }
  const centre = spec.centre ? image(spec.centre, MID, MID, CENTRE) : "";
  const label = `${spec.centre || "Directions"}` + (around.length ? `, with ${around.join(", ")}` : "");
  return drawingEl("compass", { width: SIZE, height: SIZE, maxWidth: 320, label }, cross + centre + pictures + letters);
}
