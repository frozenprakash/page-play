// Draws a two-pan balance: a stand, a beam, and a pan hanging from each end with
// pictures in it. `down` says which pan is lower: "left", "right", "level", or "ask"
// (drawn level, with a question mark over the beam).

import { drawingEl, esc } from "./drawing.js";
import { pictureUrl } from "../../core/pictures.js";

const WIDTH = 340;
const HEIGHT = 236;
const PIVOT = [170, 56];
const ARM = 115; // from the pivot to each end of the beam
const HANG = 120; // from a beam end down to its pan
const PAN = 100; // pan width
const TILT = 12; // degrees
const WOOD = "#c98b4f";
const WOOD_EDGE = "#7a4a22";
const BRASS = "#f4c95d";
const BRASS_EDGE = "#a77b1c";
const STRING = "#6b7a90";

const n = (v) => v.toFixed(1);

const image = (name, x, y, size) =>
  `<image href="${esc(pictureUrl(name))}" x="${n(x)}" y="${n(y)}" width="${n(size)}" height="${n(size)}"/>`;

// The pictures piled in a pan: a pyramid, widest row at the bottom, so the pile
// fits inside the strings. `rim` is the middle of the pan's top edge.
function pile(name, count, [x, rim]) {
  let base = 1;
  while ((base * (base + 1)) / 2 < count) base += 1;
  const size = Math.min(46, 84 / base);
  let out = "";
  let left = count;
  for (let row = 0; left > 0; row += 1) {
    const inRow = Math.min(left, base - row);
    for (let i = 0; i < inRow; i += 1) {
      out += image(name, x - (inRow * size) / 2 + i * size, rim + 4 - (row + 1) * size * 0.92, size);
    }
    left -= inRow;
  }
  return out;
}

// A pan hanging from the beam end at (x, y): strings, the bowl, and what is in it.
function pan([x, y], side) {
  const rim = y + HANG;
  const half = PAN / 2;
  const strings =
    `<path d="M${n(x - half + 4)},${n(rim)} L${n(x)},${n(y)} L${n(x + half - 4)},${n(rim)}" fill="none" ` +
    `stroke="${STRING}" stroke-width="2" stroke-linejoin="round"/>`;
  const bowl =
    `<path d="M${n(x - half)},${n(rim)} Q${n(x)},${n(rim + 30)} ${n(x + half)},${n(rim)} Z" fill="${BRASS}" ` +
    `stroke="${BRASS_EDGE}" stroke-width="3" stroke-linejoin="round"/>`;
  const things = side && side.picture ? pile(side.picture, Math.max(1, Math.min(10, Math.round(Number(side.count) || 1))), [x, rim]) : "";
  return strings + things + bowl + `<circle cx="${n(x)}" cy="${n(y)}" r="3.5" fill="${STRING}"/>`;
}

function stand() {
  const [px, py] = PIVOT;
  return (
    `<path d="M${px - 46},${HEIGHT - 4} L${px - 30},${HEIGHT - 20} L${px + 30},${HEIGHT - 20} L${px + 46},${HEIGHT - 4} Z" ` +
    `fill="${WOOD}" stroke="${WOOD_EDGE}" stroke-width="3" stroke-linejoin="round"/>` +
    `<rect x="${px - 6}" y="${py}" width="12" height="${HEIGHT - 20 - py}" fill="${WOOD}" stroke="${WOOD_EDGE}" stroke-width="3"/>`
  );
}

// The question mark for "which side will go down?".
function ask() {
  const [px, py] = PIVOT;
  return (
    `<circle cx="${px}" cy="${py - 30}" r="20" fill="#e85d04" stroke="#fff" stroke-width="3"/>` +
    `<text x="${px}" y="${py - 29}" font-size="28" font-weight="800" fill="#fff" text-anchor="middle" dominant-baseline="central">?</text>`
  );
}

const describe = (side) => (side && side.picture ? `${Math.round(Number(side.count) || 1)} ${side.picture}` : "nothing");

export function balanceEl({ left, right, down = "level" } = {}) {
  const [px, py] = PIVOT;
  // Turning the beam: the lower end goes down by the same amount the other goes up.
  const turn = down === "left" ? -TILT : down === "right" ? TILT : 0;
  const angle = (turn * Math.PI) / 180;
  const dx = ARM * Math.cos(angle);
  const dy = ARM * Math.sin(angle);
  const ends = [
    [px - dx, py - dy],
    [px + dx, py + dy],
  ];
  const beam =
    `<rect x="${px - ARM - 6}" y="${py - 6}" width="${(ARM + 6) * 2}" height="12" rx="6" fill="${WOOD}" ` +
    `stroke="${WOOD_EDGE}" stroke-width="3" transform="rotate(${turn} ${px} ${py})"/>` +
    `<circle cx="${px}" cy="${py}" r="7" fill="${BRASS}" stroke="${WOOD_EDGE}" stroke-width="3"/>`;
  const body = stand() + pan(ends[0], left) + pan(ends[1], right) + beam + (down === "ask" ? ask() : "");
  const lower = down === "left" || down === "right" ? `, the ${down} side is down` : down === "ask" ? ", which side goes down?" : ", level";
  return drawingEl(
    "balance",
    { width: WIDTH, height: HEIGHT, maxWidth: 340, label: `A balance: ${describe(left)} on the left, ${describe(right)} on the right${lower}` },
    body
  );
}
