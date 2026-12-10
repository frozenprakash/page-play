// Plays the steps of an activity page one after another.
// Each step names an engine; the engine is loaded only when it is needed.

import { el } from "../core/dom.js";
import { say, sfx } from "../core/audio.js";

const tools = { say, sfx, el };

async function loadEngine(name) {
  try {
    return (await import(`./${name}/index.js`)).default;
  } catch {
    return null;
  }
}

// Returns { stop() }. Calls onFinish({ mistakes, rounds }) after the last step.
export function playSteps(root, steps, { onFinish }) {
  let current = null;
  let stopped = false;
  const total = { mistakes: 0, rounds: 0 };

  async function runStep(index) {
    if (stopped) return;
    if (index >= steps.length) return onFinish(total);
    const step = steps[index];
    const engine = await loadEngine(step.engine);
    if (stopped) return;
    if (!engine) {
      root.replaceChildren(el("p", { class: "notice", text: "This activity is still being made." }));
      return;
    }
    root.dataset.engine = step.engine;
    current = engine.start({
      root,
      data: step.data,
      intro: step.say || "",
      tools,
      done(result) {
        total.mistakes += result.mistakes;
        total.rounds += result.rounds;
        runStep(index + 1);
      },
    });
  }

  runStep(0);
  return {
    stop() {
      stopped = true;
      current?.stop();
    },
  };
}

// Three stars for a nearly clean run, two for a few slips, one for finishing.
export function starsFor({ mistakes }) {
  if (mistakes <= 1) return 3;
  if (mistakes <= 4) return 2;
  return 1;
}
