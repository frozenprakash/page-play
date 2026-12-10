// arrange: things shown mixed up; tap them first to last, and each moves into the next numbered slot.

import { runRounds } from "../shared/rounds.js";
import { renderItem, itemSpeech } from "../shared/items.js";
import { mixedUp } from "../shared/shuffle.js";
import { useStyle } from "../shared/style.js";

useStyle(import.meta.url);

const HINTS = { first: "Which one comes first?", next: "Which one comes next?" };
const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Puts the thing in the slot, sliding and shrinking it there from where it was.
function moveInto(tile, slot) {
  const from = tile.getBoundingClientRect();
  slot.append(tile);
  const to = tile.getBoundingClientRect();
  if (calm.matches) return;
  const start = `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})`;
  tile.animate([{ transform: start, transformOrigin: "0 0" }, { transform: "none", transformOrigin: "0 0" }], {
    duration: 280,
    easing: "ease-out",
  });
}

function drawRound(round, api) {
  const { el, sfx, say } = api.tools;
  const things = round.things;
  let done = 0;

  const slots = things.map((_, i) =>
    el("span", { class: "arrange-slot" }, el("span", { class: "arrange-number", text: String(i + 1) }))
  );
  slots[0].classList.add("is-next");
  const labels = things.some((thing) => thing.label) ? " has-labels" : "";
  const line = el("div", { class: `arrange-line${labels}`, style: `--count:${things.length}` }, slots);

  // Up to three sit side by side on a phone; four or five are split over two rows.
  const columns = things.length <= 3 ? things.length : Math.ceil(things.length / 2);
  const tray = el("div", { class: "arrange-tray", style: `--columns:${columns};--count:${things.length}` });
  for (const thing of mixedUp(things)) {
    const tile = el("button", { class: "tile arrange-thing", type: "button" }, renderItem(thing));
    const home = el("span", { class: "arrange-home" }, tile);
    tile.addEventListener("click", () => {
      if (tile.classList.contains("is-right")) return;
      if (!same(thing, things[done])) {
        tile.classList.add("is-wrong");
        setTimeout(() => tile.classList.remove("is-wrong"), 600);
        return api.wrong(round.hint || (done === 0 ? HINTS.first : HINTS.next));
      }
      // The thing's place in the tray keeps its size, so the others do not jump when it leaves.
      home.style.minHeight = `${home.offsetHeight}px`;
      tile.classList.add("is-right");
      tile.tabIndex = -1;
      slots[done].classList.replace("is-next", "is-full");
      moveInto(tile, slots[done]);
      done += 1;
      if (done === things.length) return api.correct();
      slots[done].classList.add("is-next");
      sfx("tap");
      const word = itemSpeech(thing);
      if (word) say(word);
    });
    tray.append(home);
  }
  api.stage.append(line, tray);
}

export default {
  start(ctx) {
    return runRounds(ctx, drawRound);
  },
};
