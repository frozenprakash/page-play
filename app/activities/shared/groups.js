// Draws equal groups: `times` groups with `each` pictures in every one.
// A group sits on its holder picture (a plate, a basket), or in a rounded box.

import { drawingEl, esc } from "./drawing.js";
import { pictureUrl } from "../../core/pictures.js";

const CELL = 100; // one group
const GAP = 8;

const image = (name, x, y, size) =>
  `<image href="${esc(pictureUrl(name))}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${size.toFixed(1)}" height="${size.toFixed(1)}"/>`;

// Things laid out in rows inside a square; a short last row sits in the middle.
// `most` stops one or two things from growing as big as the whole square.
function spread(count, columns, x, y, side, most, draw) {
  const rows = Math.ceil(count / columns);
  const size = Math.min(most, side / Math.max(columns, rows));
  const top = y + (side - rows * size) / 2;
  let out = "";
  for (let i = 0; i < count; i += 1) {
    const row = Math.floor(i / columns);
    const inRow = row === rows - 1 ? count - row * columns : columns;
    out += draw(x + (side - inRow * size) / 2 + (i % columns) * size, top + row * size, size);
  }
  return out;
}

function oneGroup(x, y, { of, each, holder }) {
  // On a holder the pictures stay small enough for the holder to show round them.
  const inset = holder ? 14 : 9;
  const back = holder
    ? image(holder, x, y, CELL)
    : `<rect x="${x + 2}" y="${y + 2}" width="${CELL - 4}" height="${CELL - 4}" rx="16" fill="#fff" stroke="#aebbd0" stroke-width="3"/>`;
  const columns = Math.ceil(Math.sqrt(each));
  return back + spread(each, columns, x + inset, y + inset, CELL - inset * 2, holder ? 40 : CELL, (px, py, size) => image(of, px, py, size));
}

export function groupsEl(spec = {}) {
  const whole = (n) => Math.max(1, Math.min(10, Math.round(Number(n) || 1)));
  const each = whole(spec.each);
  const times = whole(spec.times);
  // Up to three groups stand in a line; ten make two rows of five.
  const columns = times <= 3 ? times : times === 10 ? 5 : Math.ceil(Math.sqrt(times));
  const rows = Math.ceil(times / columns);
  const step = CELL + GAP;
  const width = columns * step - GAP;
  let body = "";
  for (let i = 0; i < times; i += 1) {
    const row = Math.floor(i / columns);
    const inRow = row === rows - 1 ? times - row * columns : columns;
    body += oneGroup(((columns - inRow) * step) / 2 + (i % columns) * step, row * step, { ...spec, each });
  }
  return drawingEl(
    "groups",
    {
      width,
      height: rows * step - GAP,
      maxWidth: Math.min(columns * 100, 340),
      label: `${times} groups of ${each} ${spec.of}`,
    },
    body
  );
}
