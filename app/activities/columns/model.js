// The picture above the sum: both numbers as bundles of ten and loose sticks.
// It tells style.css how big the drawings are (--uw across, --uh down, in drawing units),
// so the CSS can shrink them, and the written sum, until everything fits.
// --room is the height the picture started with: the sum keeps that much room, so it does
// not jump when a ten is opened and the picture changes shape.

import { renderItem } from "../shared/items.js";

const GAP = 4; // drawing units between two drawings of the same number

// One drawing, with the size it was drawn at.
function drawing(el, count) {
  const node = el("span", { class: "col-drawing" }, renderItem({ bundles: count }));
  const { width, height } = node.querySelector("svg").viewBox.baseVal;
  node.style.setProperty("--dw", width);
  return { node, width, height };
}

// `frame` is the whole round: the sizes are set on it, because the written sum makes room too.
export function buildModel(el, frame, { a, b, sign }) {
  const first = el("span", { class: "col-number" });
  const second = el("span", { class: "col-number" });
  const model = el("div", { class: "col-model" }, first, el("span", { class: "col-model-sign", text: sign }), second);
  const sizes = [];

  function show(holder, counts, at) {
    const drawings = counts.map((count) => drawing(el, count));
    holder.replaceChildren(...drawings.map((one) => one.node));
    sizes[at] = {
      width: drawings.reduce((total, one) => total + one.width, GAP * (drawings.length - 1)),
      height: Math.max(...drawings.map((one) => one.height)),
    };
    frame.style.setProperty("--uw", sizes.reduce((total, size) => total + size.width, 0));
    frame.style.setProperty("--uh", Math.max(...sizes.map((size) => size.height)));
  }

  show(first, [a], 0);
  show(second, [b], 1);
  frame.style.setProperty("--room", Math.max(...sizes.map((size) => size.height)));
  frame.classList.add("has-model");
  frame.prepend(model);

  return {
    // One bundle of the first number is untied: one ten less, and ten more loose sticks.
    // The shared drawing ties every ten sticks, so the loose ones are drawn as two lots side by side.
    openTen() {
      const tens = Math.floor(a / 10) - 1;
      const loose = (a % 10) + 10;
      show(first, [tens * 10, 9, loose - 9].filter((count) => count > 0), 0);
      first.classList.add("is-new");
    },
  };
}
