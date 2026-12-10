// The "row" layout: shuffled cards in a tray, and a line of slots they move into.

import { mixedUp } from "../shared/shuffle.js";

const calm = window.matchMedia("(prefers-reduced-motion: reduce)");

// Puts the card in the slot, sliding it there from where it was.
function moveInto(tile, slot) {
  const from = tile.getBoundingClientRect();
  slot.append(tile);
  const to = tile.getBoundingClientRect();
  if (calm.matches) return;
  tile.animate(
    [{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` }, { transform: "none" }],
    { duration: 260, easing: "ease-out" }
  );
}

export function drawRow({ wanted, tap, api }) {
  const { el } = api.tools;
  // Up to five fit side by side on a phone; more are split over two even rows.
  const columns = wanted.length <= 5 ? wanted.length : Math.ceil(wanted.length / 2);
  const slots = wanted.map(() => el("span", { class: "order-slot" }));
  const line = el("div", { class: "order-line", style: `--columns:${columns}` }, slots);
  const tray = el("div", { class: "order-tray", style: `--columns:${columns}` });
  let filled = 0;
  slots[0].classList.add("is-next");

  for (const number of mixedUp(wanted)) {
    const tile = el("button", { class: "tile order-card", type: "button", text: String(number) });
    tile.addEventListener("click", () => {
      if (tile.classList.contains("is-right") || !tap(number, tile)) return;
      tile.classList.add("is-right");
      slots[filled].classList.replace("is-next", "is-full");
      moveInto(tile, slots[filled]);
      filled += 1;
      slots[filled]?.classList.add("is-next");
    });
    // The card's place in the tray stays, so the others do not jump when it leaves.
    tray.append(el("span", { class: "order-home" }, tile));
  }
  api.stage.append(line, tray);
}
