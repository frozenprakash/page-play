// order: tap the numbers in order, smallest first ("up") or biggest first ("down").

import { runRounds } from "../shared/rounds.js";
import { useStyle } from "../shared/style.js";
import { drawRow } from "./row.js";
import { drawScatter } from "./scatter.js";

useStyle(import.meta.url);

const HINTS = {
  up: "Look for the smallest number that is left.",
  down: "Look for the biggest number that is left.",
};

function drawRound(round, api) {
  const { sfx, say } = api.tools;
  const direction = round.direction === "down" ? "down" : "up";
  const wanted = [...round.cards].sort((a, b) => (direction === "down" ? b - a : a - b));
  let done = 0;

  // A layout calls this for every tapped number. True means it was the next one.
  function tap(number, tile) {
    if (number !== wanted[done]) {
      tile.classList.add("is-wrong");
      setTimeout(() => tile.classList.remove("is-wrong"), 600);
      api.wrong(round.hint || HINTS[direction]);
      return false;
    }
    done += 1;
    if (done === wanted.length) api.correct();
    else {
      sfx("tap");
      say(String(number));
    }
    return true;
  }

  // A row holds nine cards at most; more than that are always spread around.
  const draw = round.layout === "scatter" || wanted.length > 9 ? drawScatter : drawRow;
  draw({ wanted, tap, api });
}

export default {
  start(ctx) {
    return runRounds(ctx, drawRound);
  },
};
