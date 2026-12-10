// Draws play money: round rupee coins and rupee notes. These are simple tokens
// of our own, with one colour for each value. They do not copy real money.

import { drawingEl } from "./drawing.js";

const INK = "#1d3557";
const EDGE = "rgb(0 0 0 / 0.28)";
const COINS = {
  1: { colour: "#cfd8e3", r: 17 },
  2: { colour: "#f0a868", r: 19 },
  5: { colour: "#ffd23f", r: 21 },
  10: { colour: "#8fe0c2", r: 23 },
};
const NOTES = { 10: "#f7b98b", 20: "#cfe58a", 50: "#8fd6f5", 100: "#cdb8f7" };

const words = (x, y, size, value) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="800" fill="${INK}" text-anchor="middle" dominant-baseline="central">₹${value}</text>`;

const COIN = {
  cell: [50, 50],
  single: 84, // px wide when shown alone
  each: 52, // px for each column when there are several
  columns: (count) => Math.min(5, Math.ceil(Math.sqrt(count))),
  draw(x, y, value) {
    const { colour, r } = COINS[value] || COINS[1];
    return (
      `<circle cx="${x + 25}" cy="${y + 25}" r="${r}" fill="${colour}" stroke="${EDGE}" stroke-width="2"/>` +
      `<circle cx="${x + 25}" cy="${y + 25}" r="${r - 4}" fill="none" stroke="#fff" stroke-opacity="0.6" stroke-width="1.5"/>` +
      words(x + 25, y + 25, value > 9 ? 15 : 18, value)
    );
  },
};

const NOTE = {
  cell: [100, 56],
  single: 130,
  each: 110,
  columns: (count) => (count <= 3 ? 1 : count <= 10 ? 2 : 3),
  draw(x, y, value) {
    return (
      `<rect x="${x + 3}" y="${y + 4}" width="94" height="48" rx="8" fill="${NOTES[value] || NOTES[10]}" stroke="${EDGE}" stroke-width="2"/>` +
      `<rect x="${x + 8}" y="${y + 9}" width="84" height="38" rx="5" fill="none" stroke="#fff" stroke-opacity="0.7" stroke-width="1.5"/>` +
      `<circle cx="${x + 17}" cy="${y + 28}" r="4" fill="#fff" opacity="0.7"/><circle cx="${x + 83}" cy="${y + 28}" r="4" fill="#fff" opacity="0.7"/>` +
      words(x + 50, y + 28, 21, value)
    );
  },
};

function moneyEl(kind, name, value, count) {
  const many = Math.max(1, Math.min(20, Math.round(Number(count) || 1)));
  const columns = kind.columns(many);
  const rows = Math.ceil(many / columns);
  const [w, h] = kind.cell;
  let body = "";
  for (let i = 0; i < many; i += 1) {
    const row = Math.floor(i / columns);
    // A short last row sits in the middle.
    const inRow = row === rows - 1 ? many - row * columns : columns;
    body += kind.draw(((columns - inRow) * w) / 2 + (i % columns) * w, row * h, value);
  }
  return drawingEl(
    name,
    {
      width: columns * w,
      height: rows * h,
      maxWidth: many === 1 ? kind.single : columns * kind.each,
      label: many === 1 ? `${value} rupee ${name}` : `${many} ${name}s of ${value} rupees`,
    },
    body
  );
}

export const coinEl = (value, count = 1) => moneyEl(COIN, "coin", value, count);
export const noteEl = (value, count = 1) => moneyEl(NOTE, "note", value, count);
