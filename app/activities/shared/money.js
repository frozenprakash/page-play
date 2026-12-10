// Draws play money: rupee coins, rupee notes and small paise coins. These are simple
// tokens of our own, with one colour for each value. They do not copy real money.

import { drawingEl } from "./drawing.js";

const INK = "#1d3557";
const EDGE = "rgb(0 0 0 / 0.28)";
const COINS = {
  1: { colour: "#cfd8e3", r: 17 },
  2: { colour: "#f0a868", r: 19 },
  5: { colour: "#ffd23f", r: 21 },
  10: { colour: "#8fe0c2", r: 23 },
  20: { colour: "#f49ac1", r: 24, inner: "#fbd3e4" },
};
const NOTES = { 10: "#f7b98b", 20: "#cfe58a", 50: "#8fd6f5", 100: "#cdb8f7", 200: "#ffb3c6", 500: "#ffd166" };
// Paise coins are smaller than any rupee coin, and all one old-brass colour.
const PAISE = { 10: 12, 20: 13, 25: 14, 50: 15 };
const BRASS = "#c4a06a";

const words = (x, y, size, value, text = `₹${value}`) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="800" fill="${INK}" text-anchor="middle" dominant-baseline="central">${text}</text>`;

// Points of a twelve-sided edge round (cx, cy): the 20 coin has one, so it looks unlike the round 10.
const twelveSides = (cx, cy, r) =>
  Array.from({ length: 12 }, (_, i) => {
    const turn = (i * Math.PI) / 6;
    return `${(cx + r * Math.sin(turn)).toFixed(1)},${(cy - r * Math.cos(turn)).toFixed(1)}`;
  }).join(" ");
const rupees = (name) => (value, many) => (many === 1 ? `${value} rupee ${name}` : `${many} ${name}s of ${value} rupees`);

const COIN = {
  cell: [50, 50],
  single: 84, // px wide when shown alone
  each: 52, // px for each column when there are several
  columns: (count) => Math.min(5, Math.ceil(Math.sqrt(count))),
  label: rupees("coin"),
  draw(x, y, value) {
    const { colour, r, inner } = COINS[value] || COINS[1];
    if (inner) {
      // Two colours: a twelve-sided outer ring and a round middle.
      return (
        `<polygon points="${twelveSides(x + 25, y + 25, r)}" fill="${colour}" stroke="${EDGE}" stroke-width="2" stroke-linejoin="round"/>` +
        `<circle cx="${x + 25}" cy="${y + 25}" r="${r - 7}" fill="${inner}" stroke="#fff" stroke-opacity="0.8" stroke-width="1.5"/>` +
        words(x + 25, y + 25, 15, value)
      );
    }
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
  label: rupees("note"),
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
      label: kind.label(value, many),
    },
    body
  );
}

export const coinEl = (value, count = 1) => moneyEl(COIN, "coin", value, count);
export const noteEl = (value, count = 1) => moneyEl(NOTE, "note", value, count);

// A smaller cell than a rupee coin's, at the same scale, so a paise coin looks smaller than ₹1.
const PAISE_COIN = {
  cell: [36, 36],
  single: 78,
  each: 37,
  columns: COIN.columns,
  label: (value, many) => (many === 1 ? `${value} paise coin` : `${many} coins of ${value} paise`),
  draw(x, y, value) {
    const r = PAISE[value];
    return (
      `<circle cx="${x + 18}" cy="${y + 18}" r="${r}" fill="${BRASS}" stroke="${EDGE}" stroke-width="2"/>` +
      `<circle cx="${x + 18}" cy="${y + 18}" r="${r - 2.5}" fill="none" stroke="#fff" stroke-opacity="0.5" stroke-width="1"/>` +
      words(x + 18, y + 18, 9.5, value, `${value}p`)
    );
  },
};

export const paiseEl = (value, count = 1) => moneyEl(PAISE_COIN, "paise", PAISE[value] ? value : 50, count);
