// The question after the dealing: "how many?", with three number buttons made here.

import { shuffled } from "../shared/shuffle.js";

// The right number and two near it, mixed up. Near numbers make the child count, not guess.
function choices(answer) {
  const near = shuffled([answer - 2, answer - 1, answer + 1, answer + 2].filter((n) => n >= 1));
  return shuffled([answer, near[0], near[1]]);
}

// Speaks `question` and returns a row of buttons. `hint` is said after a wrong number.
export function askHowMany(api, { question, answer, hint }) {
  const { el, say } = api.tools;
  // The question is only spoken, so the child can ask to hear it again.
  const again = el("button", { class: "round-button share-again", type: "button", "aria-label": "Hear it again", text: "🔊" });
  again.addEventListener("click", () => say(question));
  const row = el("div", { class: "share-ask" }, again);
  for (const number of choices(answer)) {
    const tile = el("button", { class: "tile share-answer", type: "button", text: String(number) });
    tile.addEventListener("click", () => {
      if (number === answer) {
        tile.classList.add("is-right");
        return api.correct();
      }
      tile.classList.add("is-wrong");
      setTimeout(() => tile.classList.remove("is-wrong"), 600);
      api.wrong(hint);
    });
    row.append(tile);
  }
  say(question);
  return row;
}
