// choose: tap the right one (or all the right ones) from a few options.

import { runRounds } from "../shared/rounds.js";
import { renderItem, itemSpeech } from "../shared/items.js";
import { useStyle } from "../shared/style.js";
import { shrinkToFit } from "../shared/fit.js";

useStyle(import.meta.url);

function drawRound(round, api) {
  const { el, sfx, say } = api.tools;
  const answers = [].concat(round.answer);
  const found = new Set();

  if (round.show?.length) {
    api.stage.append(el("div", { class: "choose-show" }, round.show.map((item) => renderItem(item))));
  }

  // Wide drawings (equal groups, a measured thing) need a full row each to stay countable.
  const wide = round.options.length <= 3 && round.options.some((option) => option.groups || option.measure);
  const columns = wide ? 1 : round.options.length === 3 ? 3 : 2;
  const grid = el("div", { class: wide ? "tile-grid choose-options is-wide" : "tile-grid choose-options", style: `--columns:${columns}` });
  round.options.forEach((option, position) => {
    const tile = el("button", { class: "tile", type: "button" }, renderItem(option));
    tile.addEventListener("click", () => {
      if (found.has(position)) return;
      if (!answers.includes(position)) {
        tile.classList.add("is-wrong");
        setTimeout(() => tile.classList.remove("is-wrong"), 600);
        return api.wrong();
      }
      found.add(position);
      tile.classList.add("is-right");
      if (found.size === answers.length) return api.correct();
      sfx("tap");
      const word = itemSpeech(option);
      if (word) say(word);
    });
    grid.append(tile);
  });
  api.stage.append(grid);
  shrinkToFit(api.stage);
}

export default {
  start(ctx) {
    return runRounds(ctx, drawRound);
  },
};
