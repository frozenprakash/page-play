// The top of a graph round: what the child counts from.
// Either all the things mixed up in one picture, or a small table of numbers.

import { pictureEl } from "../../core/pictures.js";
import { shuffled } from "../shared/shuffle.js";

// Fewer things are drawn bigger. Twenty are drawn small enough to sit ten in a row on a phone,
// which leaves the height for the chart below.
function pictureSize(total) {
  if (total <= 6) return 46;
  if (total <= 10) return 40;
  if (total <= 16) return 34;
  return 28;
}

// Every thing, mixed together. It is built once for the round, so nothing moves while the child counts.
export function mixedPicture(el, things) {
  const all = shuffled(things.flatMap((thing) => Array.from({ length: thing.count }, () => thing.picture)));
  const box = el("div", { class: "graph-mix", style: `--pic:${pictureSize(all.length)}px` });
  all.forEach((name, i) => {
    const picture = pictureEl(name, "graph-loose");
    // A fixed wobble per place, so the things look scattered but stay easy to count.
    const shift = ((i * 37) % 21) - 10;
    const lift = ((i * 53) % 17) - 8;
    picture.style.transform = `translate(${shift}%, ${lift}%) rotate(${shift}deg)`;
    box.append(picture);
  });
  return box;
}

// A table with one cell for each kind: its picture, and how many, as a big numeral.
export function numbersTable(el, things) {
  return el(
    "div",
    { class: "graph-table", style: `--kinds:${things.length}` },
    things.map((thing) =>
      el("div", { class: "graph-entry" }, pictureEl(thing.picture), el("span", { class: "graph-number", text: String(thing.count) }))
    )
  );
}
