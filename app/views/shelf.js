// The first screen: a shelf with one cover per book.

import { el } from "../core/dom.js";
import { loadLibrary } from "../core/loader.js";
import { pictureEl } from "../core/pictures.js";
import { countDone } from "../core/progress.js";
import { routeHref } from "../core/router.js";

function coverLink(book) {
  const total = book.lastPage - book.firstPage + 1;
  const done = countDone(book.id);
  return el(
    "a",
    { class: "cover", href: routeHref({ view: "book", bookId: book.id }), style: `--cover:${book.colour}` },
    el("span", { class: "cover-title", text: book.title }),
    el("span", { class: "cover-grade", text: `Grade ${book.grade}` }),
    el("span", { class: "cover-picture" }, pictureEl(book.picture)),
    el("span", { class: "cover-progress", text: done > 0 ? `${done} of ${total} pages done` : `${total} pages` })
  );
}

export async function showShelf(root) {
  const shelf = el("div", { class: "shelf-books" });
  root.replaceChildren(
    el(
      "main",
      { class: "shelf" },
      el("h1", { class: "shelf-title", text: "PagePlay" }),
      el("p", { class: "shelf-tagline", text: "Pick a book. Turn the pages. Tap a page to play." }),
      shelf,
      el(
        "footer",
        { class: "shelf-footer" },
        "Free and open source. An independent project, not affiliated with NCERT, CBSE or any school. ",
        el("a", { href: "PLAN.html", text: "About the project" })
      )
    )
  );

  const books = await loadLibrary();
  if (books.length === 0) shelf.append(el("p", { class: "notice", text: "No books yet." }));
  else shelf.append(...books.map(coverLink));
  return () => {};
}
