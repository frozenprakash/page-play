// One piece (a coin, a counter, a number card) drawn at the size its holder asks for.
// The size comes from the CSS variable --piece on the palette tile or the tray.

import { renderItem } from "../shared/items.js";

export function pieceEl(el, item, extraClass = "") {
  // A number is drawn as a small card, so two "1" cards side by side do not read as "11".
  const card = item.number != null || item.text != null ? " is-card" : "";
  return el("span", { class: `make-piece${card}${extraClass ? ` ${extraClass}` : ""}` }, renderItem(item));
}

// How many of the first piece show the amount that is in the tray from the start.
export function startCount(round) {
  const start = round.start || 0;
  return start > 0 ? Math.max(1, Math.round(start / round.pieces[0].value)) : 0;
}
