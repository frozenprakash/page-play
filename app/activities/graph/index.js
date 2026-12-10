// graph: count each kind of thing, then build a picture chart of them.
// Tap a column to add one picture to it; tap its top picture, or the minus, to take one away.

import { runRounds } from "../shared/rounds.js";
import { useStyle } from "../shared/style.js";
import { mixedPicture, numbersTable } from "./source.js";
import { makeColumn } from "./column.js";

useStyle(import.meta.url);

const MOST = 10; // a column holds no more than this
const FEWEST_SLOTS = 5; // a column is always drawn with room for at least this many
// A fixed line, so it can have a ready-made sound file.
const HINT = "Count each kind again. Then fix the chart.";

function drawRound(round, api) {
  const { el, sfx, say } = api.tools;
  const counts = round.things.map(() => 0);

  // Draws one column again. The pictures are as big as the tallest stack allows:
  // big while the stacks are short, smaller for all columns alike as one of them grows.
  function show(kind, grew) {
    columns[kind].draw(counts[kind], { grew, full: counts[kind] >= MOST });
    chart.style.setProperty("--slots", Math.max(FEWEST_SLOTS, Math.min(MOST, Math.max(...counts) + 1)));
  }

  const columns = round.things.map((thing, kind) =>
    makeColumn(el, thing, round.mark || thing.picture, {
      add() {
        if (counts[kind] >= MOST) return columns[kind].flash("is-full");
        counts[kind] += 1;
        show(kind, true);
        sfx("tap");
        if (thing.label) say(thing.label);
      },
      take() {
        if (counts[kind] === 0) return;
        counts[kind] -= 1;
        show(kind);
        sfx("tap");
      },
    })
  );

  const check = el("button", { class: "big-button graph-check", type: "button", "aria-label": "Check", text: "✓" });
  check.addEventListener("click", () => {
    const off = columns.filter((_, kind) => counts[kind] !== round.things[kind].count);
    if (off.length === 0) {
      chart.classList.add("is-right");
      return api.correct();
    }
    api.wrong(round.hint || HINT);
    for (const column of off) column.flash("is-off");
  });

  // The tick stands beside the chart, not under it: on a phone the height is needed for the stacks.
  const chart = el("div", { class: "graph-chart" }, columns.map((column) => column.node), check);
  const source = round.from === "numbers" ? numbersTable(el, round.things) : mixedPicture(el, round.things);
  columns.forEach((_, kind) => show(kind));
  api.stage.append(source, chart);
}

export default {
  start(ctx) {
    return runRounds(ctx, drawRound);
  },
};
