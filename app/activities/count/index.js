// count: count what is shown, then tap the number.

import { runRounds } from "../shared/rounds.js";
import { renderItem } from "../shared/items.js";
import { useStyle } from "../shared/style.js";
import { shrinkToFit } from "../shared/fit.js";

useStyle(import.meta.url);

function drawRound(round, api) {
  const { el } = api.tools;
  // Four or more single things are a line to count along (a train, a queue): keep them in one row.
  const isLine = round.show.length >= 4 && round.show.every((item) => item.count == null);
  api.stage.append(
    el("div", { class: isLine ? "count-show is-line" : "count-show" }, round.show.map((item) => renderItem(item)))
  );

  const row = el("div", { class: "tile-row count-choices" });
  for (const number of round.choices) {
    const tile = el("button", { class: "tile count-tile", type: "button", text: String(number) });
    tile.addEventListener("click", () => {
      if (number === round.answer) {
        tile.classList.add("is-right");
        return api.correct();
      }
      tile.classList.add("is-wrong");
      setTimeout(() => tile.classList.remove("is-wrong"), 600);
      api.wrong(round.hint || "Count again. Touch each one as you count.");
    });
    row.append(tile);
  }
  api.stage.append(row);
  shrinkToFit(api.stage);
}

export default {
  start(ctx) {
    return runRounds(ctx, drawRound);
  },
};
