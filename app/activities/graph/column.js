// One column of the picture chart: a stack that grows from the line upwards,
// the kind's picture under the line as the column's name, and a minus button below.

import { pictureEl } from "../../core/pictures.js";

// `stacked` is the picture to pile up (the kind's own, or the round's `mark`).
// `add` and `take` are called when the child asks for one more or one fewer.
export function makeColumn(el, thing, stacked, { add, take }) {
  // A faint plus sits where the next picture will go, to show that the column can be tapped.
  const next = el("span", { class: "graph-next", "aria-hidden": "true", text: "+" });
  const name = thing.label || thing.picture.replaceAll("-", " ");
  const stack = el("span", { class: "graph-stack" });
  const grow = el(
    "button",
    { class: "graph-grow", type: "button", "aria-label": `Add one: ${name}` },
    stack,
    el("span", { class: "graph-floor" }),
    pictureEl(thing.picture, "graph-name")
  );
  const less = el("button", { class: "graph-less", type: "button", "aria-label": `Take one away: ${name}`, text: "−" });
  const node = el("div", { class: "graph-column" }, grow, less);

  // The whole column adds one. Only its top picture takes one away.
  grow.addEventListener("click", (event) => (event.target.closest(".is-top") ? take() : add()));
  less.addEventListener("click", take);

  // Plays a short animation on the column: "is-full" or "is-off" (see style.css).
  function flash(state) {
    node.classList.remove("is-full", "is-off");
    void node.offsetWidth; // restart the animation
    node.classList.add(state);
  }

  return {
    node,
    flash,
    // Shows `count` pictures. With `grew`, the top one pops in. A `full` column has no plus.
    draw(count, { grew, full } = {}) {
      node.classList.remove("is-full", "is-off");
      const pictures = Array.from({ length: count }, (_, i) => pictureEl(stacked, i === count - 1 ? "graph-one is-top" : "graph-one"));
      if (grew) pictures.at(-1)?.classList.add("is-new");
      stack.replaceChildren(...pictures, ...(full ? [] : [next]));
      less.disabled = count === 0;
    },
  };
}
