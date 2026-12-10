// The book screen: the 3D book, arrows to turn pages, and the page strip.

import { el } from "../core/dom.js";
import { loadBook } from "../core/loader.js";
import { go, noteRoute, routeHref } from "../core/router.js";
import { sfx, pageSlide, pageDrop } from "../core/audio.js";
import { createBook } from "../book/book.js";
import { makeFaces } from "./faces.js";
import { makePageStrip } from "./page-strip.js";

export async function showBook(root, bookId, startPage) {
  const book = await loadBook(bookId);
  if (!book) {
    root.replaceChildren(el("p", { class: "notice", text: "This book could not be found." }));
    return () => {};
  }

  let viewer = null;
  const faces = makeFaces(book, (face) => viewer?.redraw(face));
  const strip = makePageStrip(book, (page) => viewer?.goTo(faces.faceOfPage(page), { animate: true }));
  const stage = el("div", { class: "book-stage" });

  root.replaceChildren(
    el(
      "header",
      { class: "top-bar" },
      el("a", { class: "round-button", href: routeHref({ view: "shelf" }), "aria-label": "All books", text: "🏠" }),
      el("h1", { text: `${book.title} · Grade ${book.grade}` })
    ),
    el(
      "main",
      { class: "book-screen" },
      el("button", { class: "turn-button turn-prev", type: "button", "aria-label": "Previous page", text: "‹", onclick: () => viewer?.prev() }),
      stage,
      el("button", { class: "turn-button turn-next", type: "button", "aria-label": "Next page", text: "›", onclick: () => viewer?.next() })
    ),
    strip.element
  );

  const visiblePages = (visible) => visible.map(faces.pageOfFace).filter((page) => page != null);

  viewer = createBook(stage, {
    faceCount: faces.faceCount,
    startFace: startPage != null ? faces.faceOfPage(Math.min(Math.max(startPage, book.firstPage), book.lastPage)) : 0,
    drawFace: faces.draw,
    onFaceTap(face) {
      const page = faces.pageOfFace(face);
      if (page == null) return face === 0 ? viewer.next() : undefined;
      sfx("tap");
      go({ view: "play", bookId, page });
    },
    onTurn: () => sfx("turn"),
    onSlide: pageSlide,
    onDrop: pageDrop,
    onChange(visible) {
      const pages = visiblePages(visible);
      strip.setCurrent(pages);
      // Remember the place, so coming back from an activity opens the same pages.
      noteRoute(pages.length ? { view: "book", bookId, page: pages[0] } : { view: "book", bookId });
    },
  });
  strip.setCurrent(visiblePages(viewer.visibleFaces || []));

  return () => viewer.destroy();
}
