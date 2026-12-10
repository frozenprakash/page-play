// pattern: a row of things with gaps; tap the thing that belongs in each gap.

import { runRounds } from "../shared/rounds.js";
import { renderItem, itemSpeech } from "../shared/items.js";
import { mixedUp } from "../shared/shuffle.js";
import { useStyle } from "../shared/style.js";

useStyle(import.meta.url);

const HINT = "Look at the row from the start. What comes here?";
const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Slides a thing that was just put in a gap there from the tray tile it came from.
function slideFrom(tile, thing) {
  if (calm.matches) return;
  const from = tile.getBoundingClientRect();
  const to = thing.getBoundingClientRect();
  const x = from.left + from.width / 2 - (to.left + to.width / 2);
  const y = from.top + from.height / 2 - (to.top + to.height / 2);
  thing.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: "none" }], { duration: 260, easing: "ease-out" });
}

function drawRound(round, api) {
  const { el, sfx, say } = api.tools;
  const cells = round.row.map((item) =>
    el("span", { class: item ? "pattern-cell" : "pattern-cell is-gap" }, item && renderItem(item))
  );
  const gaps = cells.filter((cell) => cell.classList.contains("is-gap"));
  let filled = 0;
  gaps[0]?.classList.add("is-now");

  // Up to six sit in one line on a phone; more are split over two even lines.
  const columns = cells.length <= 6 ? cells.length : Math.ceil(cells.length / 2);
  const row = el("div", { class: "pattern-row", style: `--columns:${columns};--count:${cells.length}` }, cells);

  // A tile stays in the tray after it is used: two gaps may need the same thing.
  const tray = el("div", { class: "tile-row pattern-tray" });
  for (const item of mixedUp(round.tray)) {
    const tile = el("button", { class: "tile pattern-tile", type: "button" }, renderItem(item));
    tile.addEventListener("click", () => {
      const gap = gaps[filled];
      if (!gap) return;
      if (!same(item, round.fill[filled])) {
        tile.classList.add("is-wrong");
        setTimeout(() => tile.classList.remove("is-wrong"), 600);
        return api.wrong(round.hint || HINT);
      }
      const thing = renderItem(item);
      gap.append(thing);
      gap.classList.replace("is-now", "is-filled");
      slideFrom(tile, thing);
      filled += 1;
      if (filled === gaps.length) return api.correct();
      gaps[filled].classList.add("is-now");
      sfx("tap");
      const word = itemSpeech(item);
      if (word) say(word);
    });
    tray.append(tile);
  }
  api.stage.append(row, tray);
}

export default {
  start(ctx) {
    return runRounds(ctx, drawRound);
  },
};
