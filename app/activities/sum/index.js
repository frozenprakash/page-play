// sum: add, take away or multiply, then tap the answer.
// The two numbers are shown as things to count (see model.js), then as a number sentence.

import { runRounds } from "../shared/rounds.js";
import { useStyle } from "../shared/style.js";
import { buildModel } from "./model.js";
import { sentenceEl } from "./sentence.js";

useStyle(import.meta.url);

// The written signs: a real minus sign (wider than a hyphen) and a real times sign.
const SIGNS = { "+": "+", "-": "−", x: "×" };

// How the numbers are drawn: a kind that model.js knows, or "numbers" for the sentence alone.
function kindOf(round) {
  const shown = round.with;
  if (round.op === "x") return shown?.picture ? (shown.layout === "array" ? "array" : "groups") : "numbers";
  return shown?.picture ? "picture" : shown || "numbers";
}

function drawRound(round, api) {
  const { el } = api.tools;
  const { a, b } = round;
  const minus = round.op === "-";
  const times = round.op === "x";
  const result = times ? a * b : minus ? a - b : a + b;
  const part = round.find === "part";
  const answer = part ? b : result;
  const kind = kindOf(round);
  // With numbers alone the sentence is all there is to see, so it is always shown.
  const signs = round.signs !== false || kind === "numbers";
  // Multiplying may be written as adding the same number again and again.
  const repeat = times && round.as === "add" && !part;
  const sum = { a, b, op: SIGNS[round.op], minus, result, part, kind, signs, repeat, picture: round.with?.picture, holder: round.with?.holder };

  const model = buildModel(el, sum);
  if (model) api.stage.append(model);
  if (signs) {
    const sentence = sentenceEl(el, sum);
    if (!model) sentence.classList.add("is-big");
    api.stage.append(sentence);
  }

  const row = el("div", { class: "tile-row sum-choices" });
  for (const number of round.choices) {
    // A three-figure number is written a little smaller, so it stays inside its tile.
    const tile = el("button", { class: number > 99 ? "tile sum-tile is-long" : "tile sum-tile", type: "button", text: String(number) });
    tile.addEventListener("click", () => {
      if (number !== answer) {
        tile.classList.add("is-wrong");
        setTimeout(() => tile.classList.remove("is-wrong"), 600);
        return api.wrong();
      }
      tile.classList.add("is-right");
      // Fill every question mark with the answer. The runner's short cheer keeps it on screen.
      for (const ask of api.stage.querySelectorAll(".sum-ask")) {
        ask.textContent = String(answer);
        ask.classList.add("is-right");
      }
      api.correct();
    });
    row.append(tile);
  }
  api.stage.append(row);
}

export default {
  start(ctx) {
    return runRounds(ctx, drawRound);
  },
};
