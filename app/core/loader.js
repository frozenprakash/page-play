// Loads the content data files (library, books, pages) and remembers them.

const ROOT = new URL("../../content/", import.meta.url);
const cache = new Map();

function fetchJson(path) {
  if (!cache.has(path)) {
    cache.set(
      path,
      fetch(new URL(path, ROOT))
        .then((response) => (response.ok ? response.json() : null))
        .catch(() => null)
    );
  }
  return cache.get(path);
}

export async function loadLibrary() {
  const library = await fetchJson("library.json");
  const books = await Promise.all((library?.books || []).map(loadBook));
  return books.filter(Boolean);
}

export async function loadBook(bookId) {
  const book = await fetchJson(`${bookId}/book.json`);
  return book ? { ...book, id: bookId } : null;
}

export function chapterOf(book, page) {
  return book.chapters.find(({ pages }) => page >= pages[0] && page <= pages[1]) || null;
}

const pages = new Map(); // "bookId#page" -> page data, once loaded

function pageKey(bookId, page) {
  return `${bookId}#${page}`;
}

// The page data, or null when that page has no file yet.
export async function loadPage(book, page) {
  const chapter = chapterOf(book, page);
  if (!chapter) return null;
  const file = `page-${String(page).padStart(3, "0")}.json`;
  const data = await fetchJson(`${book.id}/${chapter.folder}/${file}`);
  if (data) pages.set(pageKey(book.id, page), data);
  return data;
}

// Page data if it has already been loaded, without waiting.
export function peekPage(bookId, page) {
  return pages.get(pageKey(bookId, page)) || null;
}
