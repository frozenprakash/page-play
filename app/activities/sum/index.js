// sum: add or take away, then tap the answer.
// The two numbers are shown as things to count (see model.js), then as a number sentence.

import { runRounds } from "../shared/rounds.js";
import { useStyle } from "../shared/style.js";
import { buildModel } from "./model.js";

useStyle(import.meta.url);

const MINUS = "−"; // a real minus sign, wider than a hyphen

// The written sentence: "3 + 2 = ?" or, when the second number is hidden, "14 − ? = 6".
function sentenceEl(el, sum) {
  const number = (value) => el("span", { class: "sum-num", text: String(value) });
  const sign = (text) => el("span", { class: "sum-sign", text });
  const ask = el("span", { class: "sum-ask", text: "?" });
  return el(
    "div",
    { class: "sum-sentence" },
    number(sum.a),
    sign(sum.op),
    sum.part ? ask : number(sum.b),
    sign("="),
    sum.part ? number(sum.result) : ask
  );
}

function drawRound(round, api) {
  const { el } = api.tools;
  const minus = round.op === "-";
  const result = minus ? round.a - round.b : round.a + round.b;
  const part = round.find === "part";
  const answer = part ? round.b : result;
  const kind = typeof round.with === "object" ? "picture" : round.with || "numbers";
  // With numbers alone the sentence is all there is to see, so it is always shown.
  const signs = round.signs !== false || kind === "numbers";
  const sum = { a: round.a, b: round.b, op: minus ? MINUS : "+", minus, result, part, kind, signs, picture: round.with?.picture };

  const model = buildModel(el, sum);
  if (model) api.stage.append(model);
  if (signs) {
    const sentence = sentenceEl(el, sum);
    if (!model) sentence.classList.add("is-big");
    api.stage.append(sentence);
  }

  const row = el("div", { class: "tile-row sum-choices" });
  for (const number of round.choices) {
    const tile = el("button", { class: "tile sum-tile", type: "button", text: String(number) });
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
