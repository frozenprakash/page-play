// The ten-frame tray: 2 by 5 boxes that fill one by one, top row first.
// A second frame is shown when the target is above 10. Tapping a filled box takes the newest piece back.

import { pieceEl, startCount } from "./piece.js";
import { keepFitting } from "./fit.js";

export function frameTray(round, api, takeBack, nudge) {
  const { el } = api.tools;
  const fixed = startCount(round);
  const frames = Math.max(round.target, fixed) > 10 ? 2 : 1;
  const set = el("div", { class: "make-frame-set" });
  const node = el("div", { class: "make-frames" }, set);
  const boxes = [];
  // The boxes get smaller when two frames would not fit a small screen.
  keepFitting(api, node, set, { name: "--box", biggest: 56, smallest: 24 });

  for (let f = 0; f < frames; f += 1) {
    const frame = el("div", { class: "make-frame" });
    for (let i = 0; i < 10; i += 1) {
      const at = boxes.length;
      const box = el("button", { class: "make-box", type: "button", "aria-label": "Box" });
      box.addEventListener("click", () => {
        if (at < fixed) nudge(box);
        else if (box.dataset.kind) takeBack();
      });
      boxes.push(box);
      frame.append(box);
    }
    set.append(frame);
  }

  // Only the boxes that changed are drawn again, so the others do not flicker.
  function draw(added, newest) {
    boxes.forEach((box, at) => {
      const kind = at < fixed ? 0 : added[at - fixed];
      const name = kind == null ? "" : String(kind);
      if ((box.dataset.kind || "") === name) return;
      box.dataset.kind = name;
      box.classList.toggle("is-fixed", at < fixed);
      if (kind == null) return box.replaceChildren();
      const fresh = newest != null && at === fixed + added.length - 1;
      box.replaceChildren(pieceEl(el, round.pieces[kind].item, fresh ? "is-new" : ""));
    });
  }

  return { node, draw, hasRoom: (added) => fixed + added.length < boxes.length };
}
