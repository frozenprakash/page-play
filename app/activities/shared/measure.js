// Draws a thing stretched long, with unit pictures laid end to end under it,
// so a child can count "how many handspans long".

import { drawingEl, esc } from "./drawing.js";
import { pictureUrl } from "../../core/pictures.js";

const UNIT = 40; // one unit picture
const GAP = 4;
const MARK = "#9aa5b1";

export function measureEl(spec = {}) {
  const units = Math.max(1, Math.min(12, Math.round(Number(spec.units) || 1)));
  const length = units * UNIT;
  const tall = units === 1 ? UNIT : 48;
  // The thing is a square picture, pulled sideways to the full length.
  const thing =
    `<image href="${esc(pictureUrl(spec.thing))}" width="${tall}" height="${tall}" ` +
    `transform="translate(2 0) scale(${(length / tall).toFixed(3)} 1)"/>`;
  let row = "";
  for (let i = 0; i < units; i += 1) {
    row += `<image href="${esc(pictureUrl(spec.unit))}" x="${2 + i * UNIT}" y="${tall + GAP}" width="${UNIT}" height="${UNIT}"/>`;
  }
  // Two end marks show that the thing and the row of units are the same length.
  const height = tall + GAP + UNIT;
  const marks = [2, length + 2]
    .map((x) => `<line x1="${x}" y1="1" x2="${x}" y2="${height - 1}" stroke="${MARK}" stroke-width="1.5" stroke-dasharray="4 3"/>`)
    .join("");
  return drawingEl(
    "measure",
    {
      width: length + 4,
      height,
      maxWidth: Math.min(units * 60, 340),
      label: `${spec.thing}, ${units} ${spec.unit} long`,
    },
    marks + thing + row
  );
}
