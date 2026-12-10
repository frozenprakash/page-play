// Runs an activity round by round, so each engine only has to draw one round.
// It speaks and shows the question, counts mistakes, moves on, and reports the result.

import { openingLine } from "../../core/spoken.js";

const NEXT_ROUND_DELAY = 900;
const DEFAULT_HINT = "Not quite. Try again.";

export function runRounds(ctx, renderRound) {
  const { root, data, tools } = ctx;
  const { el } = tools;
  const rounds = data?.rounds || [];
  let index = 0;
  let mistakes = 0;
  let stopped = false;
  let cleanups = [];
  let question = ctx.intro || "";
  let timer = null;

  const promptText = el("span", { class: "prompt-text" });
  const prompt = el(
    "button",
    { class: "prompt", type: "button", "aria-label": "Hear it again", onclick: () => tools.say(question) },
    el("span", { class: "prompt-icon", "aria-hidden": "true", text: "🔊" }),
    promptText
  );
  const hintLine = el("p", { class: "hint-line", role: "status" });
  const stage = el("div", { class: "stage" });
  const dots = el("div", { class: "round-dots", "aria-hidden": "true" });
  root.replaceChildren(prompt, hintLine, stage, dots);

  function cleanup() {
    clearTimeout(timer);
    for (const fn of cleanups) fn();
    cleanups = [];
  }

  function drawDots() {
    dots.replaceChildren(
      ...rounds.map((_, i) => el("span", { class: i < index ? "dot is-done" : i === index ? "dot is-now" : "dot" }))
    );
  }

  function showRound() {
    cleanup();
    const round = rounds[index];
    const spoken = index === 0 ? openingLine(ctx.intro, round.say) : round.say || question;
    question = round.say || question;
    promptText.textContent = question;
    hintLine.textContent = "";
    stage.className = "stage";
    stage.replaceChildren();
    drawDots();

    let answered = false;
    const api = {
      stage,
      tools,
      round,
      index,
      correct() {
        if (answered || stopped) return;
        answered = true;
        tools.sfx("good");
        stage.classList.add("is-done");
        timer = setTimeout(nextRound, NEXT_ROUND_DELAY);
      },
      wrong(hint) {
        if (answered || stopped) return;
        mistakes += 1;
        const line = hint || round.hint || DEFAULT_HINT;
        tools.sfx("oops");
        hintLine.textContent = line;
        stage.classList.remove("is-shaking");
        void stage.offsetWidth; // restart the shake
        stage.classList.add("is-shaking");
        tools.say(line);
      },
      // Takes the last hint off the screen, when the round moves on to a new question.
      clearHint() {
        hintLine.textContent = "";
      },
      onCleanup(fn) {
        cleanups.push(fn);
      },
    };
    renderRound(round, api);
    tools.say(spoken);
  }

  function nextRound() {
    index += 1;
    if (index < rounds.length) return showRound();
    cleanup();
    root.removeEventListener("pageplay:skip", skip);
    ctx.done({ mistakes, rounds: rounds.length });
  }

  // For automated tests: lets a script move on without solving the round.
  function skip() {
    if (!stopped) nextRound();
  }
  root.addEventListener("pageplay:skip", skip);

  if (rounds.length === 0) ctx.done({ mistakes: 0, rounds: 0 });
  else showRound();

  return {
    stop() {
      stopped = true;
      cleanup();
      root.removeEventListener("pageplay:skip", skip);
    },
  };
}
