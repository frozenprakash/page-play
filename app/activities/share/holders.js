// The holders under the pile: plates to share onto, or the groups that have been made.
// Each one is a card with its things on top and the holder picture (or a plain plate) below.
// The things and the holder are two buttons, so "give one" and "take one back" never get mixed up.

import { pictureEl } from "../../core/pictures.js";
import { keepGrid } from "./fit.js";
import { fly } from "./fly.js";

const BIGGEST = 44; // px: one thing on a holder

// `count` cards. `roomFor` is how many things each should have room for without shrinking.
// `tappable` cards call give(i) and takeBack(i); the others start hidden and are shown by reveal().
export function makeHolders(api, round, { count, roomFor, tappable, give, takeBack }) {
  const { el } = api.tools;
  // Up to four stand in a line; five and six make two rows of three.
  const across = count <= 4 ? count : 3;
  const node = el("div", {
    class: "share-holders",
    dataset: { rows: String(Math.ceil(count / across)), across: String(across) },
    style: `--across:${across}`,
  });
  const part = tappable ? "button" : "span";

  const stacks = []; // the things on each card
  const cards = [];
  for (let i = 0; i < count; i += 1) {
    const stack = el("span", { class: "share-stack" });
    const things = el(part, { class: "share-things", type: tappable && "button", "aria-label": tappable && "Take one back" }, stack);
    const card = el("div", { class: tappable ? "share-card" : "share-card is-waiting" }, things);
    // A group made with no holder is just its things in the card's ring: there is nothing to tap there.
    if (tappable || round.holder) {
      const picture = round.holder ? pictureEl(round.holder) : el("span", { class: "share-dish" });
      const holder = el(part, { class: "share-holder", type: tappable && "button", "aria-label": tappable && "Give one" }, picture);
      card.append(holder);
      if (tappable) holder.addEventListener("click", () => give(i));
    }
    if (tappable) things.addEventListener("click", () => takeBack(i));
    stacks.push(stack);
    cards.push(card);
    node.append(card);
  }

  // Every card uses the same size of thing, so equal shares look equal.
  const counts = () => stacks.map((stack) => stack.childElementCount);
  const fit = keepGrid(api, node, stacks[0].parentElement, () => Math.max(roomFor, ...counts()), BIGGEST);

  // Puts one thing on card `i`. `from` is where it was on the screen.
  function add(i, from) {
    const bit = pictureEl(round.of, "share-bit");
    stacks[i].append(bit);
    fit();
    fly(bit, from);
  }

  return {
    node,
    counts,
    add,
    card: (i) => cards[i],
    // Takes the newest thing off card `i`. Returns where it was on the screen.
    remove(i) {
      const bit = stacks[i].lastElementChild;
      const from = bit.getBoundingClientRect();
      bit.remove();
      fit();
      return from;
    },
    // Shows card `i` as a new group, with one thing for each place in `from`.
    reveal(i, from) {
      cards[i].classList.remove("is-waiting");
      from.forEach((place) => add(i, place));
    },
    // The dealing is done: nothing can be moved any more.
    lock() {
      node.classList.add("is-locked");
    },
  };
}
