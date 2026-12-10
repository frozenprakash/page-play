// The screen for one page: runs its activity, or shows its listen/together card.

import { el } from "../core/dom.js";
import { loadBook, loadPage } from "../core/loader.js";
import { saveStars } from "../core/progress.js";
import { routeHref } from "../core/router.js";
import { stopSpeaking } from "../core/audio.js";
import { playSteps, starsFor } from "../activities/host.js";
import { showCard } from "./cards.js";
import { showFinish } from "./finish.js";

export async function showPlay(root, bookId, pageNo) {
  const book = await loadBook(bookId);
  const page = book ? await loadPage(book, pageNo) : null;
  const backHref = routeHref({ view: "book", bookId, page: pageNo });
  const body = el("main", { class: "activity" });

  root.replaceChildren(
    el(
      "header",
      { class: "top-bar" },
      el("a", { class: "round-button", href: backHref, "aria-label": "Back to the book", text: "‹" }),
      el("h1", { text: page?.title || "Page" }),
      el("span", { class: "page-number", text: `Page ${pageNo}` })
    ),
    body
  );

  if (!page) {
    body.append(el("p", { class: "notice", text: "This page is still being made." }));
    return () => {};
  }

  function finish(stars) {
    saveStars(bookId, pageNo, stars);
    showFinish(body, { bookId, page: pageNo, stars, hasNext: pageNo < book.lastPage, grownups: page.grownups });
  }

  let running = null;
  if (page.kind === "activity") {
    running = playSteps(body, page.steps || [], { onFinish: (result) => finish(starsFor(result)) });
  } else {
    showCard(body, page, () => finish(3));
  }

  return () => {
    running?.stop();
    stopSpeaking();
  };
}
