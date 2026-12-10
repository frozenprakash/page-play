// make: build an amount. Tap a piece to add one to the tray, tap the tray to take one back,
// then tap the tick to check.

import { runRounds } from "../shared/rounds.js";
import { useStyle } from "../shared/style.js";
import { pieceEl } from "./piece.js";
import { plainTray } from "./plain-tray.js";
import { frameTray } from "./frame-tray.js";

useStyle(import.meta.url);

// Fixed lines, so each can have a ready-made sound file.
const TOO_FEW = "That is not enough yet. Add some more.";
const TOO_MANY = "That is more than we need. Tap one to take it back.";

// Plays the little shake on something that cannot be used just now.
function nudge(node) {
  node.classList.remove("is-nudged");
  void node.offsetWidth; // restart the shake
  node.classList.add("is-nudged");
}

function drawRound(round, api) {
  const { el, sfx } = api.tools;
  const added = []; // the kind of each piece the child has added, oldest first

  // `kind` is a position in round.pieces; left out, the newest piece goes back.
  function takeBack(kind) {
    const at = kind == null ? added.length - 1 : added.lastIndexOf(kind);
    if (at < 0) return;
    added.splice(at, 1);
    sfx("tap");
    tray.draw(added);
  }

  const makeTray = round.tray === "tenframe" ? frameTray : plainTray;
  const tray = makeTray(round, api, takeBack, nudge);

  const palette = el("div", { class: "tile-row make-palette" });
  round.pieces.forEach((piece, kind) => {
    const tile = el("button", { class: "tile make-add", type: "button", "aria-label": "Add one" }, pieceEl(el, piece.item));
    tile.addEventListener("click", () => {
      if (!tray.hasRoom(added)) return nudge(tile);
      added.push(kind);
      sfx("tap");
      tray.draw(added, kind);
    });
    palette.append(tile);
  });

  const check = el("button", { class: "big-button make-check", type: "button", "aria-label": "Check", text: "✓" });
  check.addEventListener("click", () => {
    const total = added.reduce((sum, kind) => sum + round.pieces[kind].value, round.start || 0);
    if (total < round.target) return api.wrong(round.hint || TOO_FEW);
    if (total > round.target) return api.wrong(round.hint || TOO_MANY);
    tray.node.classList.add("is-right");
    api.correct();
  });

  api.stage.append(tray.node, palette, check);
  tray.draw(added);
}

export default {
  start(ctx) {
    return runRounds(ctx, drawRound);
  },
};
