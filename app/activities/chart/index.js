// chart: a number chart in rows of ten, or a month of a calendar, whose squares are tapped.
// Either the child taps every square that fits and then the tick,
// or some squares are empty and the child fills them from a tray of numbers.

import { runRounds } from "../shared/rounds.js";
import { mixedUp } from "../shared/shuffle.js";
import { useStyle } from "../shared/style.js";
import { drawBoard } from "./board.js";
import { makeTray } from "./tray.js";

useStyle(import.meta.url);

// Fixed lines, so each can have a ready-made sound file. The first three are also used by tap-all.
const NONE_YET = "Tap the ones that fit. Then tap the tick.";
const SOME_WRONG = "Some of these do not fit. Tap them again to take them off.";
const MORE_TO_FIND = "Good so far. There are more to find.";
const GAP_HINT = "Look at the numbers next to the empty box. Which number goes here?";

// Tap every square that fits, then the tick.
function tapTask(round, api) {
  const { el, sfx, say } = api.tools;
  const board = drawBoard(el, round.board);
  const picked = new Set();

  for (const [number, cell] of board.cells) {
    cell.setAttribute("aria-pressed", "false");
    cell.addEventListener("click", () => {
      const on = !picked.has(number);
      if (on) picked.add(number);
      else picked.delete(number);
      cell.classList.toggle("is-picked", on);
      cell.setAttribute("aria-pressed", String(on));
      sfx("tap");
      if (on) say(String(number));
    });
  }

  const check = el("button", { class: "big-button chart-check", type: "button", "aria-label": "Check", text: "✓" });
  check.addEventListener("click", () => {
    const extra = [...picked].some((number) => !round.answer.includes(number));
    const all = round.answer.every((number) => picked.has(number));
    if (extra || !all) {
      // The child's picks stay as they are, so only the slips need mending.
      return api.wrong(round.hint || (picked.size === 0 ? NONE_YET : extra ? SOME_WRONG : MORE_TO_FIND));
    }
    for (const number of picked) board.cells.get(number).classList.add("is-right");
    api.correct();
  });
  api.stage.append(board.node, check);
}

// Fill the empty squares, one at a time, from a tray of numbers.
function gapTask(round, api) {
  const { el, sfx, say } = api.tools;
  const gaps = [...new Set(round.gaps)].sort((a, b) => a - b);
  const board = drawBoard(el, round.board, gaps);
  const shown = [...board.cells.keys()].filter((number) => !gaps.includes(number));
  let filled = 0;

  // A square that has its number says it when tapped. An empty one keeps quiet.
  for (const [number, cell] of board.cells) {
    cell.addEventListener("click", () => {
      if (!cell.textContent) return;
      sfx("tap");
      say(String(number));
    });
  }
  board.cells.get(gaps[0])?.classList.add("is-now");

  // A tray that was given must still hold every missing number, or the round could not be finished.
  const offered = round.tray ? [...new Set([...round.tray, ...gaps])] : makeTray(gaps, shown);
  // Five numbers fit in one line on a phone; more are split over two even lines.
  const perLine = offered.length <= 5 ? offered.length : Math.ceil(offered.length / 2);
  const tray = el("div", { class: "chart-tray", style: `--per-line:${perLine}` });
  for (const number of mixedUp(offered)) {
    const tile = el("button", { class: number > 99 ? "tile chart-tile is-long" : "tile chart-tile", type: "button", text: String(number) });
    tile.addEventListener("click", () => {
      const cell = board.cells.get(gaps[filled]);
      if (!cell || tile.classList.contains("is-used")) return;
      if (number !== gaps[filled]) {
        tile.classList.add("is-wrong");
        setTimeout(() => tile.classList.remove("is-wrong"), 600);
        return api.wrong(round.hint || GAP_HINT);
      }
      tile.classList.add("is-used");
      cell.textContent = String(number);
      cell.classList.replace("is-now", "is-filled");
      filled += 1;
      if (filled === gaps.length) return api.correct();
      board.cells.get(gaps[filled]).classList.add("is-now");
      sfx("tap");
      say(String(number));
    });
    tray.append(tile);
  }
  api.stage.append(board.node, tray);
}

export default {
  start(ctx) {
    return runRounds(ctx, (round, api) => (round.gaps ? gapTask(round, api) : tapTask(round, api)));
  },
};
