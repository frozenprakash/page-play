// The strip under the book: every page number, grouped by chapter, to jump to any page.

import { el } from "../core/dom.js";
import { getStars } from "../core/progress.js";

export function makePageStrip(book, onPick) {
  const chips = new Map(); // page -> button
  const strip = el("nav", { class: "page-strip", "aria-label": "Pages" });

  for (const chapter of book.chapters) {
    const group = el("div", { class: "strip-chapter", style: `--chapter:${chapter.colour || book.colour}` });
    group.append(el("span", { class: "strip-chapter-title", text: chapter.title }));
    const row = el("div", { class: "strip-pages" });
    for (let page = chapter.pages[0]; page <= Math.min(chapter.pages[1], book.lastPage); page += 1) {
      const chip = el("button", {
        class: getStars(book.id, page) > 0 ? "strip-page is-done" : "strip-page",
        type: "button",
        text: String(page),
        "aria-label": `Page ${page}`,
        onclick: () => onPick(page),
      });
      chips.set(page, chip);
      row.append(chip);
    }
    group.append(row);
    strip.append(group);
  }

  return {
    element: strip,
    // Marks the pages now open in the book and scrolls them into view.
    setCurrent(pages) {
      for (const [page, chip] of chips) chip.classList.toggle("is-current", pages.includes(page));
      const first = chips.get(pages[0]);
      first?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
    },
  };
}
