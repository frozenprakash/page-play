// Draws an array: one picture repeated in neat rows and columns, on a faint
// rounded card so the whole block reads as one thing.

import { drawingEl, esc } from "./drawing.js";
import { pictureUrl } from "../../core/pictures.js";

const CELL = 40; // one picture's place in the grid
const PIC = 34; // the picture inside it; the rest is the gap that keeps rows and columns apart
const PAD = 8; // card edge round the grid
const MOST_PX = 44; // a small array must not be drawn huge: at most this many px a place

export function arrayEl(spec = {}) {
  const whole = (n) => Math.max(1, Math.min(10, Math.round(Number(n) || 1)));
  const rows = whole(spec.rows);
  const columns = whole(spec.columns);
  const of = spec.of || "star";
  const href = esc(pictureUrl(of));
  const width = columns * CELL + PAD * 2;
  const height = rows * CELL + PAD * 2;
  const inset = (CELL - PIC) / 2;
  let body = `<rect x="1.5" y="1.5" width="${width - 3}" height="${height - 3}" rx="12" fill="#eef3fa" stroke="#d3dcea" stroke-width="2"/>`;
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < columns; col += 1) {
      body += `<image href="${href}" x="${PAD + col * CELL + inset}" y="${PAD + row * CELL + inset}" width="${PIC}" height="${PIC}"/>`;
    }
  }
  const name = of.replaceAll("-", " ");
  return drawingEl(
    "array",
    {
      width,
      height,
      // 10 columns at 44 px is 440: the cap only bites for wide arrays, which then shrink to fit.
      maxWidth: Math.min(width * (MOST_PX / CELL), 340),
      label: `${rows} rows of ${columns} ${name}`,
    },
    body
  );
}
