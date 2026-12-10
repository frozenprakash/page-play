// missing: a number line with gaps; tap the number that belongs in each gap.

import { runRounds } from "../shared/rounds.js";
import { mixedUp } from "../shared/shuffle.js";
import { useStyle } from "../shared/style.js";
import { filledIn, makeTray } from "./gaps.js";

useStyle(import.meta.url);

const HINT = "Count along the line. Which number comes here?";

function drawRound(round, api) {
  const { el, sfx, say } = api.tools;
  const full = filledIn(round.sequence, round.tray);
  const gaps = round.sequence.flatMap((value, at) => (value == null ? [at] : []));
  let filled = 0;

  const cells = round.sequence.map((value) =>
    el("span", { class: value == null ? "missing-cell is-gap" : "missing-cell", text: value == null ? "" : String(value) })
  );
  const line = el("div", { class: "missing-line", style: `--cells:${Math.min(cells.length, 6)}` }, cells);
  cells[gaps[0]]?.classList.add("is-now");

  const tray = el("div", { class: "tile-row missing-tray" });
  for (const number of mixedUp(round.tray || makeTray(round.sequence, full))) {
    const tile = el("button", { class: "tile missing-tile", type: "button", text: String(number) });
    tile.addEventListener("click", () => {
      const cell = cells[gaps[filled]];
      if (!cell || tile.classList.contains("is-used")) return;
      if (number !== full[gaps[filled]]) {
        tile.classList.add("is-wrong");
        setTimeout(() => tile.classList.remove("is-wrong"), 600);
        return api.wrong(round.hint || HINT);
      }
      tile.classList.add("is-used");
      cell.textContent = String(number);
      cell.classList.replace("is-now", "is-filled");
      filled += 1;
      if (filled === gaps.length) return api.correct();
      cells[gaps[filled]].classList.add("is-now");
      sfx("tap");
      say(String(number));
    });
    tray.append(tile);
  }
  api.stage.append(line, tray);
}

export default {
  start(ctx) {
    return runRounds(ctx, drawRound);
  },
};
