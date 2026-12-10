// Draws a picture chart: each column is a stack of one picture standing on a line,
// with the same picture under the line as the column's name.

import { pictureUrl } from "../../core/pictures.js";
import { drawingEl, esc } from "./drawing.js";

const PITCH = 40; // the width one column takes
const PIC = 26; // one picture in a stack
const STEP = 28; // from one picture up to the next
const TAG = 34; // the box under the line that names the column
const EDGE = 4;
const MOST = 12; // the tallest stack that is drawn
const FEWEST_ROWS = 4; // a chart of small numbers still gets some height, so it does not look squat

const image = (name, x, y, size) =>
  `<image href="${esc(pictureUrl(name))}" x="${x}" y="${y}" width="${size}" height="${size}"/>`;

// `columns` is a list of { picture, count }. A `label` is for the voice and is not drawn.
export function graphEl({ columns = [] }) {
  const counts = columns.map((column) => Math.max(0, Math.min(MOST, Math.round(Number(column.count) || 0))));
  const rows = Math.max(FEWEST_ROWS, ...counts);
  const width = columns.length * PITCH + EDGE * 2;
  const floor = EDGE + rows * STEP + 2; // where the line is
  let body = "";

  columns.forEach((column, at) => {
    const left = EDGE + at * PITCH;
    // A pale strip behind each stack, so an empty column still shows as a column.
    body += `<rect x="${left + 3}" y="${EDGE}" width="${PITCH - 6}" height="${rows * STEP}" rx="6" fill="#f3ecdd"/>`;
    for (let i = 0; i < counts[at]; i += 1) {
      body += image(column.picture, left + (PITCH - PIC) / 2, floor - 2 - (i + 1) * STEP + (STEP - PIC) / 2, PIC);
    }
    const tagX = left + (PITCH - TAG) / 2;
    body +=
      `<rect x="${tagX}" y="${floor + 6}" width="${TAG}" height="${TAG}" rx="7" fill="#fff" stroke="#6b7a90" stroke-width="1.5"/>` +
      image(column.picture, tagX + 4, floor + 10, TAG - 8);
  });
  // The line is a middle grey, so it shows on a light tile and on a dark one.
  body += `<line x1="${EDGE}" y1="${floor}" x2="${width - EDGE}" y2="${floor}" stroke="#6b7a90" stroke-width="3" stroke-linecap="round"/>`;

  return drawingEl(
    "graph",
    {
      width,
      height: floor + 6 + TAG + EDGE,
      maxWidth: Math.min(270, width * 1.35),
      label: "a picture chart: " + columns.map((column, at) => `${counts[at]} ${column.label || column.picture}`).join(", "),
    },
    body
  );
}
