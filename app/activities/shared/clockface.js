// Draws a round clock showing an hour: the long hand on 12, the short hand on the hour.
// The clock engine uses the same drawing without its numbers and puts its own buttons there.

import { drawingEl } from "./drawing.js";

const SIZE = 100;
const MIDDLE = SIZE / 2;
const NUMBER_RADIUS = 36.5; // how far from the middle the numbers sit
const INK = "#1d3557";
const SHORT_HAND = "#e63946"; // red, so the hour hand is never mixed up with the long one

// A whole hour from 1 to 12, whatever is passed in.
const wholeHour = (hour) => ((((Math.round(Number(hour)) || 12) - 1) % 12) + 12) % 12 + 1;

// Where an hour's number sits on the face, counted from the top left in hundredths of the clock's width.
export function hourSpot(hour, radius = NUMBER_RADIUS) {
  const turn = (wholeHour(hour) * 30 * Math.PI) / 180;
  return { x: MIDDLE + radius * Math.sin(turn), y: MIDDLE - radius * Math.cos(turn) };
}

// 12, 3, 6 and 9 are bigger: on a small clock they are the ones a child can still read.
function numbers() {
  let out = "";
  for (let hour = 1; hour <= 12; hour += 1) {
    const { x, y } = hourSpot(hour);
    const size = hour % 3 === 0 ? 14 : 9.5;
    out += `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" dy="0.36em" font-size="${size}">${hour}</text>`;
  }
  return `<g fill="${INK}" font-weight="800" text-anchor="middle">${out}</g>`;
}

// `numbers: false` leaves the numbers out. The short hand is the group with class "clock-short",
// drawn pointing up and then turned, so that an engine can turn it somewhere else.
export function clockEl(hour, { numbers: withNumbers = true } = {}) {
  const at = wholeHour(hour);
  const body =
    `<circle cx="${MIDDLE}" cy="${MIDDLE}" r="47" fill="#fff" stroke="${INK}" stroke-width="4"/>` +
    (withNumbers ? numbers() : "") +
    `<line x1="${MIDDLE}" y1="${MIDDLE + 4}" x2="${MIDDLE}" y2="${MIDDLE - 27}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` +
    `<g class="clock-short" transform="rotate(${(at % 12) * 30} ${MIDDLE} ${MIDDLE})">` +
    `<line x1="${MIDDLE}" y1="${MIDDLE}" x2="${MIDDLE}" y2="${MIDDLE - 19}" stroke="${SHORT_HAND}" stroke-width="5.5" stroke-linecap="round"/></g>` +
    `<circle cx="${MIDDLE}" cy="${MIDDLE}" r="3.6" fill="${INK}"/>`;
  return drawingEl("clock", { width: SIZE, height: SIZE, maxWidth: 150, label: `${at} o'clock` }, body);
}
