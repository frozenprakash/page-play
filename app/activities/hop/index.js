// hop: a hopper sits on a number strip. Tap the number where it lands after its hops.

import { runRounds } from "../shared/rounds.js";
import { useStyle } from "../shared/style.js";
import { pictureEl } from "../../core/pictures.js";
import { arcLayer, playHops } from "./hops.js";

useStyle(import.meta.url);

// Fixed lines, so each can have a ready-made sound file.
const HINTS = {
  forward: "Hop forward one step at a time. Count the hops.",
  back: "Hop back one step at a time. Count the hops.",
};

function drawRound(round, api) {
  const { el, sfx } = api.tools;
  const direction = round.direction === "back" ? "back" : "forward";
  const wanted = round.from + (direction === "back" ? -round.hops : round.hops);
  const upTo = round.upTo || (Math.max(round.from, wanted) > 10 ? 20 : 10);
  const landing = Math.min(upTo, Math.max(1, wanted)); // never off the end of the strip
  let busy = false; // true while the hops are being shown
  let ended = false;
  api.onCleanup(() => (ended = true));

  // Each cell is one tall button: a perch for the hopper on top, the number below.
  const arcs = arcLayer();
  const strip = el("div", { class: "hop-strip", dataset: { upTo: String(upTo) } }, arcs);
  const cells = []; // cells[n] is the cell for the number n
  for (let n = 1; n <= upTo; n += 1) {
    const cell = el(
      "button",
      { class: "hop-cell", type: "button", "aria-label": String(n) },
      el("span", { class: "hop-perch" }),
      el("span", { class: "hop-number", text: String(n) })
    );
    cell.addEventListener("click", () => tap(n, cell));
    cells[n] = cell;
    strip.append(cell);
  }

  const hopper = el("span", { class: "hop-hopper" }, pictureEl(round.hopper || "frog"));
  cells[round.from].classList.add("is-start");
  cells[round.from].firstElementChild.append(hopper);

  async function tap(n, cell) {
    if (busy) return;
    if (n !== landing) {
      cell.classList.add("is-wrong");
      setTimeout(() => cell.classList.remove("is-wrong"), 600);
      return api.wrong(round.hint || HINTS[direction]);
    }
    busy = true;
    cell.classList.add("is-picked");
    await playHops({ strip, arcs, cells, hopper, from: round.from, to: landing, sfx, ended: () => ended });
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
