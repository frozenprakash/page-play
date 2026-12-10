// The plain tray: the pieces added so far, grouped by kind.
// Tapping a group takes one of that kind back. Pieces shrink so that many still fit.

import { pieceEl, startCount } from "./piece.js";
import { keepFitting } from "./fit.js";

const MOST = 40; // the tray takes no more pieces than this

export function plainTray(round, api, takeBack, nudge) {
  const { el } = api.tools;
  const fixed = startCount(round);
  const groups = el("div", { class: "make-groups" });
  const node = el("div", { class: "make-tray" }, groups);

  // Pieces start big and get smaller as the tray fills, so that many still fit.
  const fit = keepFitting(api, node, groups, { name: "--piece", biggest: 60, smallest: 20 });

  // One group: all the pieces of a kind, as one button. Rows of five are easy to count.
  function groupEl(item, count, label, extraClass = "") {
    const columns = count <= 5 ? count : count <= 20 ? 5 : 10;
    const group = el("button", {
      class: `make-group ${extraClass}`.trim(),
      type: "button",
      "aria-label": label,
      style: `--columns:${columns}`,
    });
    for (let i = 0; i < count; i += 1) group.append(pieceEl(el, item));
    return group;
  }

  // `newest` is the kind that was just added; its last piece pops in.
  function draw(added, newest) {
    const shown = [];
    if (fixed > 0) {
      const start = groupEl(round.pieces[0].item, fixed, "These stay here", "is-fixed");
      start.addEventListener("click", () => nudge(start));
      shown.push(start);
    }
    round.pieces.forEach((piece, kind) => {
      const count = added.filter((one) => one === kind).length;
      if (count === 0) return;
      const group = groupEl(piece.item, count, "Take one back");
      if (kind === newest) group.lastElementChild.classList.add("is-new");
      group.addEventListener("click", () => takeBack(kind));
      shown.push(group);
    });
    groups.replaceChildren(...shown);
    fit();
  }

  return { node, draw, hasRoom: (added) => added.length < MOST - Math.min(fixed, 20) };
}
