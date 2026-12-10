// Draws tens and ones as sticks: bundles of ten tied with a band, then loose sticks.

import { drawingEl } from "./drawing.js";

const STICK_H = 44;
const BUNDLE = 38; // room for one bundle, with its gap
const LOOSE = 8; // room for one loose stick
const ROW = 52;
const ROW_WIDTH = BUNDLE * 5; // a row holds five bundles
const TOPS = [2, 0, 3, 1, 0, 2, 0, 3, 1, 2]; // uneven stick tops, so a bundle looks hand-tied

function stick(x, y, top = 0) {
  return `<rect x="${x}" y="${y + top}" width="3" height="${STICK_H - top}" rx="1.5" fill="#e9b872" stroke="#9a6a3c" stroke-width="0.7"/>`;
}

function bundle(x, y) {
  let sticks = "";
  for (let i = 0; i < 10; i += 1) sticks += stick(x + i * 3.2, y, TOPS[i]);
  const band =
    `<rect x="${x - 1.5}" y="${y + 19}" width="35" height="8" rx="3" fill="#e63946" stroke="#a81f2b" stroke-width="0.8"/>` +
    `<circle cx="${x + 16}" cy="${y + 23}" r="2.6" fill="#ffd23f" stroke="#a81f2b" stroke-width="0.6"/>`;
  return sticks + band;
}

// `count` is 0 to 100. Loose sticks follow the bundles on the same row when there is room.
export function bundlesEl(count) {
  const total = Math.max(0, Math.min(100, Math.round(Number(count) || 0)));
  const tens = Math.floor(total / 10);
  const ones = total % 10;
  let body = "";
  let x = 0;
  let row = 0;
  let widest = 0;
  const place = (room, draw) => {
    if (x + room > ROW_WIDTH + 1) {
      x = 0;
      row += 1;
    }
    body += draw(x + 2, row * ROW + 4);
    x += room;
    widest = Math.max(widest, x);
  };
  for (let i = 0; i < tens; i += 1) place(BUNDLE, bundle);
  if (tens && ones) {
    // Keep the loose sticks together: start a new row if they do not all fit here.
    if (x + 4 + ones * LOOSE > ROW_WIDTH + 1) {
      x = 0;
      row += 1;
    } else x += 4;
  }
  for (let i = 0; i < ones; i += 1) place(LOOSE, (sx, sy) => stick(sx + 1, sy));
  const width = Math.max(widest, BUNDLE);
  return drawingEl(
    "bundles",
    {
      width,
      height: (row + 1) * ROW,
      maxWidth: width * 1.5,
      label: `${tens} bundles of ten and ${ones} sticks`,
    },
    body
  );
}
