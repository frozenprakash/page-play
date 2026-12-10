// match: join each thing on the left to its partner on the right.

import { runRounds } from "../shared/rounds.js";
import { renderItem, itemSpeech } from "../shared/items.js";
import { mixedUp } from "../shared/shuffle.js";
import { useStyle } from "../shared/style.js";
import { makeLines } from "./lines.js";

useStyle(import.meta.url);

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function drawRound(round, api) {
  const { el, sfx, say } = api.tools;
  const pairs = round.pairs;
  let picked = null; // the tile waiting for its partner: { side, pair, spec, tile }
  let joined = 0;

  // Two pairs that look the same on one side may be joined either way round.
  function fits(left, right) {
    return left === right
      || same(pairs[left].right, pairs[right].right)
      || same(pairs[left].left, pairs[right].left);
  }

  function flashWrong(tile) {
    tile.classList.add("is-wrong");
    setTimeout(() => tile.classList.remove("is-wrong"), 600);
  }

  function tap(next) {
    if (next.tile.classList.contains("is-right")) return;
    if (!picked || picked.side === next.side) {
      picked?.tile.classList.remove("is-picked");
      picked = picked?.tile === next.tile ? null : next;
      if (!picked) return;
      next.tile.classList.add("is-picked");
      sfx("tap");
      const word = itemSpeech(next.spec);
      if (word) say(word);
      return;
    }
    const first = picked;
    picked = null;
    first.tile.classList.remove("is-picked");
    const [left, right] = first.side === "left" ? [first, next] : [next, first];
    if (!fits(left.pair, right.pair)) {
      flashWrong(left.tile);
      flashWrong(right.tile);
      return api.wrong();
    }
    left.tile.classList.add("is-right");
    right.tile.classList.add("is-right");
    lines.join(left.tile, right.tile);
    joined += 1;
    if (joined === pairs.length) return api.correct();
    sfx("tap");
  }

  function makeTile(side, pair) {
    const spec = pairs[pair][side];
    const tile = el(
      "button",
      { class: `tile match-tile${spec.label ? " has-label" : ""}`, type: "button" },
      renderItem(spec)
    );
    // Tell the styles how many rows a group of pictures has, so it can be fitted to the tile.
    const group = tile.querySelector(".group");
    if (group) {
      const columns = parseInt(group.style.getPropertyValue("--columns"), 10) || 1;
      tile.style.setProperty("--rows", Math.ceil(group.children.length / columns));
    }
    tile.addEventListener("click", () => tap({ side, pair, spec, tile }));
    return tile;
  }

  const order = pairs.map((_, pair) => pair);
  const column = (side, list) =>
    el("div", { class: "match-column" }, list.map((pair) => makeTile(side, pair)));
  const board = el(
    "div",
    { class: "match-board", style: `--pairs:${pairs.length}` },
    column("left", order),
    column("right", mixedUp(order))
  );
  api.stage.append(board);
  const lines = makeLines(board);
  api.onCleanup(lines.stop);
}

export default {
  start(ctx) {
    return runRounds(ctx, drawRound);
  },
};
