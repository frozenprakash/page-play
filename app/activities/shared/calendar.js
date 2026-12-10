// Draws one month as a page of a wall calendar: the month's name, the days Sun to Sat,
// and the dates in rows of seven. Sundays are red, so "Sunday" can be found without reading.

import { drawingEl, esc } from "./drawing.js";

export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const CELL_W = 42;
const CELL_H = 32;
const TITLE = 34; // the band with the month's name
const HEAD = 24; // the row of day names
const EDGE = 2; // room for the outline
const INK = "#1d3557";
const RED = "#d62839";

// Where the dates sit: `lead` empty boxes come before the 1st, and the month needs `rows` rows.
// The chart engine lays its calendar out with this too.
export function monthGrid({ days, first }) {
  const lead = Math.max(0, WEEKDAYS.indexOf(first));
  const count = Math.max(1, Math.min(31, Math.round(Number(days) || 30)));
  return { lead, days: count, rows: Math.ceil((lead + count) / 7) };
}

// `mark` (optional) is a list of dates to ring.
export function calendarEl({ month = "", days, first, mark = [] }) {
  const grid = monthGrid({ days, first });
  const width = CELL_W * 7;
  const height = TITLE + HEAD + grid.rows * CELL_H + 4;
  const ringed = new Set([].concat(mark));

  let body =
    `<rect x="${EDGE}" y="${EDGE}" width="${width}" height="${height}" rx="10" fill="#fff"/>` +
    // The band is rounded at the top only: a rounded box with a square one over its lower half.
    `<rect x="${EDGE}" y="${EDGE}" width="${width}" height="${TITLE}" rx="10" fill="${RED}"/>` +
    `<rect x="${EDGE}" y="${EDGE + TITLE / 2}" width="${width}" height="${TITLE / 2}" fill="${RED}"/>` +
    `<text x="${EDGE + width / 2}" y="${EDGE + TITLE / 2}" font-size="20" fill="#fff">${esc(month)}</text>`;

  WEEKDAYS.forEach((day, column) => {
    const x = EDGE + (column + 0.5) * CELL_W;
    body += `<text x="${x}" y="${EDGE + TITLE + HEAD / 2 + 1}" font-size="12.5" fill="${column ? "#5b6b82" : RED}">${day}</text>`;
  });

  for (let date = 1; date <= grid.days; date += 1) {
    const place = grid.lead + date - 1;
    const x = EDGE + ((place % 7) + 0.5) * CELL_W;
    const y = EDGE + TITLE + HEAD + (Math.floor(place / 7) + 0.5) * CELL_H;
    if (ringed.has(date)) body += `<circle cx="${x}" cy="${y}" r="14" fill="#ffe8b8" stroke="#e85d04" stroke-width="3"/>`;
    body += `<text x="${x}" y="${y + 1}" font-size="18" fill="${place % 7 ? INK : RED}">${date}</text>`;
  }

  return drawingEl(
    "calendar",
    { width: width + EDGE * 2, height: height + EDGE * 2, maxWidth: 300, label: `${month}: a month of ${grid.days} days` },
    `<g font-weight="800" text-anchor="middle" dominant-baseline="central">${body}</g>` +
      `<rect x="${EDGE}" y="${EDGE}" width="${width}" height="${height}" rx="10" fill="none" stroke="#6b7a90" stroke-width="2.5"/>`
  );
}
