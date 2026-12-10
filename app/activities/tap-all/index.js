// tap-all: tap every one that fits, then tap the tick to check.

import { runRounds } from "../shared/rounds.js";
import { renderItem, itemSpeech } from "../shared/items.js";
import { useStyle } from "../shared/style.js";
import { defaultHint } from "./hints.js";

useStyle(import.meta.url);

// Fewer tiles are drawn bigger; many tiles are drawn smaller so they still fit a phone.
function tileSize(count) {
  if (count <= 6) return 88;
  if (count <= 12) return 72;
  return 60;
}

function gridColumns(count) {
  if (count <= 4) return 2;
  if (count <= 9) return 3;
  if (count <= 16) return 4;
  return 5;
}

function drawRound(round, api) {
  const { el, sfx, say } = api.tools;
  const picked = new Set(); // positions of the tiles that are switched on
  const grid = round.layout === "grid";

  const board = el("div", {
    class: `tapall-board ${grid ? "tile-grid" : "tile-row"}`,
    style: `--tile:${tileSize(round.items.length)}px; --columns:${gridColumns(round.items.length)}`,
  });
  const tiles = round.items.map((item, position) => {
    const tile = el(
      "button",
      { class: `tile tapall-tile${item.text != null ? " is-wordy" : ""}`, type: "button", "aria-pressed": "false" },
      renderItem(item)
    );
    tile.addEventListener("click", () => {
      const on = !picked.has(position);
      if (on) picked.add(position);
      else picked.delete(position);
      tile.classList.toggle("is-picked", on);
      tile.setAttribute("aria-pressed", String(on));
      sfx("tap");
      const word = on && itemSpeech(item);
      if (word) say(word);
    });
    board.append(tile);
    return tile;
  });

  function isRight() {
    if (round.answer) {
      return picked.size === round.answer.length && round.answer.every((position) => picked.has(position));
    }
    return picked.size === round.count;
  }

  const done = el(
    "button",
    { class: "big-button tapall-done", type: "button", "aria-label": "Done" },
    el("span", { class: "tapall-tick", "aria-hidden": "true", text: "✓" }),
    "Done"
  );
  done.addEventListener("click", () => {
    if (!isRight()) return api.wrong(round.hint || defaultHint(round, picked));
    for (const position of picked) tiles[position].classList.add("is-right");
    api.correct();
  });

  api.stage.append(board, done);
}

export default {
  start(ctx) {
    return runRounds(ctx, drawRound);
  },
};
