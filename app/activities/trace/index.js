// trace: trace a big numeral with a finger, one stroke after another.

import { runRounds } from "../shared/rounds.js";
import { renderItem } from "../shared/items.js";
import { useStyle } from "../shared/style.js";
import { DIGITS } from "./digits.js";
import { strokeLine } from "./path.js";
import { makeTracker } from "./tracker.js";
import { drawPad } from "./pad.js";

useStyle(import.meta.url);

// How close the middle of the finger must come to the line, in grid squares: about a fingertip.
const REACH = 2.3;

function drawRound(round, api) {
  const { el, sfx } = api.tools;
  const lines = (DIGITS[round.glyph] || []).map(strokeLine);
  if (lines.length === 0) return api.correct(); // nothing to trace

  if (round.show?.length) {
    api.stage.append(el("div", { class: "trace-show" }, round.show.map((item) => renderItem(item))));
  }
  const pad = el("div", { class: "trace-pad", dataset: { glyph: round.glyph } });
  const view = drawPad(pad, lines, round.glyph);
  const tracker = makeTracker(lines, REACH);
  let finger = null; // the pointer that is tracing just now
  view.show(0, 0);

  function follow(event) {
    const stroke = tracker.stroke;
    if (!tracker.move(view.place(event))) return;
    view.show(tracker.stroke, tracker.passed);
    if (tracker.done) api.correct();
    else if (tracker.stroke !== stroke) sfx("tap");
  }

  pad.addEventListener("pointerdown", (event) => {
    finger = event.pointerId;
    try {
      pad.setPointerCapture(finger); // keep following the finger if it slides off the pad
    } catch {
      // A pointer made by a test script cannot be captured. Tracing still works.
    }
    tracker.lift();
    follow(event);
  });
  pad.addEventListener("pointermove", (event) => {
    if (event.pointerId === finger) follow(event);
  });
  for (const name of ["pointerup", "pointercancel"]) {
    pad.addEventListener(name, (event) => {
      if (event.pointerId !== finger) return;
      finger = null;
      tracker.lift();
    });
  }
  api.stage.append(pad);
}

export default {
  start(ctx) {
    return runRounds(ctx, drawRound);
  },
};
