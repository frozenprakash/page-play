// sort: put each thing from the tray into the bin where it belongs.

import { runRounds } from "../shared/rounds.js";
import { shrinkToFit } from "../shared/fit.js";
import { renderItem, itemSpeech } from "../shared/items.js";
import { shuffled } from "../shared/shuffle.js";
import { useStyle } from "../shared/style.js";
import { makeDraggable } from "./drag.js";

useStyle(import.meta.url);

// Words and two-hand or two-block pictures need a wider tile than the rest.
function shapeOf(item) {
  if (item.text != null) return "is-wordy";
  return item.fingers > 5 || item.dots > 9 ? "is-wide" : "";
}

function drawRound(round, api) {
  const { el, sfx, say } = api.tools;
  let picked = null; // the thing waiting for a bin: { entry, tile }
  let left = round.items.length;

  const tray = el("div", { class: "sort-tray" });
  const binRow = el("div", { class: "sort-bins", style: `--columns:${round.bins.length}` });

  function pick(thing) {
    picked?.tile.classList.remove("is-picked");
    picked = thing;
    thing?.tile.classList.add("is-picked");
    binRow.classList.toggle("is-waiting", Boolean(thing));
  }

  function hear(thing) {
    sfx("tap");
    const word = itemSpeech(thing.entry.item);
    if (word) say(word);
  }

  function put(thing, bin) {
    if (thing.entry.bin !== bin.number) {
      bin.box.classList.add("is-wrong");
      setTimeout(() => bin.box.classList.remove("is-wrong"), 600);
      return api.wrong(); // the thing stays picked, ready for another bin
    }
    // Keep the empty place in the tray the same size, so nothing jumps about.
    const slot = thing.tile.parentElement;
    slot.style.minWidth = `${slot.offsetWidth}px`;
    slot.style.minHeight = `${slot.offsetHeight}px`;
    pick(null);
    thing.tile.classList.add("is-placed");
    thing.tile.tabIndex = -1;
    bin.shelf.append(thing.tile);
    left -= 1;
    if (left === 0) return api.correct();
    sfx("tap");
  }

  const bins = round.bins.map((spec, number) => {
    const sign = spec.picture ? { picture: spec.picture, label: spec.label } : { text: spec.label };
    const head = el("button", { class: "sort-bin-head", type: "button" }, renderItem(sign));
    const shelf = el("div", { class: "sort-shelf" });
    const box = el("div", { class: "tile sort-bin" }, head, shelf);
    const bin = { number, box, shelf };
    // With nothing picked, a tap on a bin says its name, so no reading is needed.
    box.addEventListener("click", () => (picked ? put(picked, bin) : say(spec.label)));
    binRow.append(box);
    return bin;
  });

  function binAt(point) {
    return bins.find(({ box }) => {
      const area = box.getBoundingClientRect();
      return point.x >= area.left && point.x <= area.right && point.y >= area.top && point.y <= area.bottom;
    });
  }

  function showOver(bin) {
    for (const { box } of bins) box.classList.toggle("is-over", box === bin?.box);
  }

  for (const entry of shuffled(round.items)) {
    const tile = el(
      "button",
      { class: `tile sort-thing ${shapeOf(entry.item)}`, type: "button" },
      renderItem(entry.item)
    );
    const thing = { entry, tile };
    makeDraggable(tile, {
      canMove: () => !tile.classList.contains("is-placed"),
      onTap() {
        if (picked === thing) return pick(null);
        pick(thing);
        hear(thing);
      },
      onStart() {
        if (picked === thing) return;
        pick(thing);
        hear(thing);
      },
      onMove: (point) => showOver(binAt(point)),
      onDrop(point) {
        showOver(null);
        const bin = point && binAt(point);
        if (bin) put(thing, bin);
      },
    });
    tray.append(el("span", { class: "sort-slot" }, tile));
  }

  api.stage.append(tray, binRow);
  shrinkToFit(api.stage);
}

export default {
  start(ctx) {
    return runRounds(ctx, drawRound);
  },
};
