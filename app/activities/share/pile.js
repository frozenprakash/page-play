// The pile: every thing drawn once, in rows. A thing that is given out leaves a gap,
// so the ones still there do not move about.

import { pictureEl } from "../../core/pictures.js";
import { keepGrid } from "./fit.js";

const BIGGEST = 44; // px: one thing in the pile

// `tappable` makes the whole pile a button (for making groups).
export function makePile(api, round, tappable) {
  const { el } = api.tools;
  const bits = Array.from({ length: round.total }, () => pictureEl(round.of, "share-bit"));
  const node = el(
    tappable ? "button" : "div",
    { class: "share-pile", type: tappable && "button", "aria-label": tappable && "Take a group out" },
    el("span", { class: "share-bits" }, bits)
  );
  let left = round.total;
  // Room is kept for every thing, so the pile looks the same size from start to end.
  keepGrid(api, node, node, () => round.total, BIGGEST, 10);

  return {
    node,
    left: () => left,
    // Takes the last thing out. Returns where it was on the screen, so it can be shown flying away.
    take() {
      left -= 1;
      bits[left].classList.add("is-gone");
      return bits[left].getBoundingClientRect();
    },
    // Puts one thing back, and returns its picture.
    putBack() {
      left += 1;
      bits[left - 1].classList.remove("is-gone");
      return bits[left - 1];
    },
  };
}
