// The screen after a page is finished: stars, and where to go next.

import { el } from "../core/dom.js";
import { say, sfx } from "../core/audio.js";
import { routeHref } from "../core/router.js";
import { grownupsNote } from "./cards.js";

const PRAISE = ["Well done!", "Great work!", "You did it!"];

export function showFinish(root, { bookId, page, stars, hasNext, grownups }) {
  const praise = PRAISE[page % PRAISE.length];
  const starRow = el("div", { class: "finish-stars", role: "img", "aria-label": `${stars} stars` });
  for (let i = 0; i < 3; i += 1) {
    starRow.append(el("span", { class: i < stars ? "star is-on" : "star", text: "★", style: `--delay:${i * 0.18}s` }));
  }

  root.replaceChildren(
    el(
      "section",
      { class: "finish" },
      starRow,
      el("h2", { class: "finish-title", text: praise }),
      hasNext
        ? el("a", { class: "big-button", href: routeHref({ view: "play", bookId, page: page + 1 }), text: "Next page ›" })
        : null,
      el("a", { class: "big-button is-quiet", href: routeHref({ view: "book", bookId, page }), text: "Back to the book" }),
      grownupsNote(grownups)
    )
  );
  sfx("win");
  say(praise);
}
