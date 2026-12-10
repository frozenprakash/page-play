// Remembers which pages a child has finished. Saved only on this device.

const KEY = "pageplay.progress.v1";

function readAll() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}

function writeAll(all) {
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    // Storage can be full or switched off. The site still works without it.
  }
}

export function getStars(bookId, page) {
  return readAll()[bookId]?.[page] || 0;
}

// Keeps the best result for a page.
export function saveStars(bookId, page, stars) {
  const all = readAll();
  const book = all[bookId] || {};
  book[page] = Math.max(book[page] || 0, stars);
  all[bookId] = book;
  writeAll(all);
}

export function countDone(bookId) {
  return Object.keys(readAll()[bookId] || {}).length;
}
