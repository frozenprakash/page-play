// hop: a hopper sits on a number strip. Tap the number where it lands after its hops.
// The strip may count in ones, or in jumps of `by` (fives, tens) between any two numbers.

import { runRounds } from "../shared/rounds.js";
import { useStyle } from "../shared/style.js";
import { pictureEl } from "../../core/pictures.js";
import { arcLayer, playHops } from "./hops.js";
import { stripNumbers, stripLayout } from "./strip.js";

useStyle(import.meta.url);

// Fixed lines, so each can have a ready-made sound file.
const HINTS = {
  forward: "Hop forward one step at a time. Count the hops.",
  back: "Hop back one step at a time. Count the hops.",
};

function drawRound(round, api) {
  const { el, sfx } = api.tools;
  const direction = round.direction === "back" ? "back" : "forward";
  const numbers = stripNumbers(round);
  const { wide, rows, columns } = stripLayout(round, numbers.length);
  // Places on the strip are counted in tiles from its start, so one hop is one tile whatever `by` is.
  const start = Math.max(0, numbers.indexOf(round.from));
  const wanted = start + (direction === "back" ? -round.hops : round.hops);
  const landing = Math.min(numbers.length - 1, Math.max(0, wanted)); // never off the end of the strip
  let busy = false; // true while the hops are being shown
  let ended = false;
  api.onCleanup(() => (ended = true));

  // Each cell is one tall button: a perch for the hopper on top, the number below.
  const arcs = arcLayer();
  const strip = el(
    "div",
    { class: wide ? "hop-strip is-wide" : "hop-strip", dataset: { rows: String(rows) }, style: `--columns:${columns}` },
    arcs
  );
  const cells = numbers.map((n, place) => {
    const cell = el(
      "button",
      { class: "hop-cell", type: "button", "aria-label": String(n) },
      el("span", { class: "hop-perch" }),
      el("span", { class: "hop-number", text: String(n) })
    );
    cell.addEventListener("click", () => tap(place, cell));
    strip.append(cell);
    return cell;
  });

  const hopper = el("span", { class: "hop-hopper" }, pictureEl(round.hopper || "frog"));
  cells[start].classList.add("is-start");
  cells[start].firstElementChild.append(hopper);

  async function tap(place, cell) {
    if (busy) return;
    if (place !== landing) {
      cell.classList.add("is-wrong");
      setTimeout(() => cell.classList.remove("is-wrong"), 600);
      return api.wrong(round.hint || HINTS[direction]);
    }
    busy = true;
    cell.classList.add("is-picked");
    await playHops({ strip, arcs, cells, hopper, from: start, to: landing, sfx, ended: () => ended });
    if (ended) return;
    cell.classList.add("is-right");
    api.correct();
  }

  api.stage.append(strip);
}

export default {
  start(ctx) {
    return runRounds(ctx, drawRound);
  },
};
