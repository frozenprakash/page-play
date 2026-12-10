// Works out where every square of a board goes, then draws the board.
// A board is a number chart in rows of ten, a piece cut out of one, or a month of a calendar.

import { monthGrid, WEEKDAYS } from "../shared/calendar.js";

// The squares of a board: each has its number and its place, column and row counted from 0.
function layOut(board) {
  if (board.month) {
    const { lead, days, rows } = monthGrid(board);
    const squares = Array.from({ length: days }, (_, i) => ({
      number: i + 1,
      column: (lead + i) % 7,
      row: Math.floor((lead + i) / 7),
    }));
    return { columns: 7, rows, squares };
  }
  let numbers = board.only?.length ? [...new Set(board.only)] : [];
  if (numbers.length === 0) for (let n = board.from; n <= board.to; n += 1) numbers.push(n);
  numbers = numbers.sort((a, b) => a - b);
  // A number keeps its true place on the chart: 28 sits under 18 and beside 27.
  const placed = numbers.map((number) => ({ number, column: (number - 1) % 10, row: Math.floor((number - 1) / 10) }));
  // Rows and columns with nothing in them are left off, so a small piece is drawn big.
  const left = Math.min(...placed.map((square) => square.column));
  const top = Math.min(...placed.map((square) => square.row));
  const squares = placed.map((square) => ({ ...square, column: square.column - left, row: square.row - top }));
  return {
    columns: Math.max(...squares.map((square) => square.column)) + 1,
    rows: Math.max(...squares.map((square) => square.row)) + 1,
    squares,
  };
}

// Draws the board. Returns its element and a map from each number to its square (a button).
// The numbers in `empty` get a square with nothing written in it.
export function drawBoard(el, board, empty = []) {
  const { columns, rows, squares } = layOut(board);
  const month = Boolean(board.month);
  const grid = el("div", { class: "chart-grid" });
  if (month) {
    WEEKDAYS.forEach((day, column) => {
      grid.append(el("span", { class: column ? "chart-day" : "chart-day is-sunday", style: `grid-column:${column + 1}`, text: day }));
    });
  }
  const cells = new Map();
  for (const { number, column, row } of squares) {
    const gap = empty.includes(number);
    const cell = el("button", {
      class: "chart-cell" + (gap ? " is-gap" : "") + (number > 99 ? " is-long" : "") + (month && column === 0 ? " is-sunday" : ""),
      type: "button",
      style: `grid-column:${column + 1}; grid-row:${row + (month ? 2 : 1)}`,
      text: gap ? "" : String(number),
    });
    cells.set(number, cell);
    grid.append(cell);
  }
  const node = el(
    "div",
    { class: month ? "chart-area is-month" : "chart-area", style: `--columns:${columns}; --rows:${rows}` },
    month && el("div", { class: "chart-month", text: board.month }),
    grid
  );
  return { node, cells };
}
