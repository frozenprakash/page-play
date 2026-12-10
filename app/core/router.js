// Turns the address after "#" into a place in the site, and back.
//   #/                              the shelf
//   #/cbse/grade-1/maths            a book
//   #/cbse/grade-1/maths/p/18       the book, opened at page 18
//   #/cbse/grade-1/maths/play/18    the activity for page 18

export function parseRoute(hash = location.hash) {
  const parts = hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  if (parts.length === 0) return { view: "shelf" };

  const marker = parts[parts.length - 2];
  const page = Number(parts[parts.length - 1]);
  if ((marker === "p" || marker === "play") && Number.isInteger(page)) {
    const bookId = parts.slice(0, -2).join("/");
    return { view: marker === "play" ? "play" : "book", bookId, page };
  }
  return { view: "book", bookId: parts.join("/") };
}

export function routeHref(route) {
  if (route.view === "shelf") return "#/";
  if (route.view === "play") return `#/${route.bookId}/play/${route.page}`;
  if (route.page != null) return `#/${route.bookId}/p/${route.page}`;
  return `#/${route.bookId}`;
}

export function go(route, { replace = false } = {}) {
  const href = routeHref(route);
  if (replace) history.replaceState(null, "", href);
  else location.hash = href;
  if (replace) window.dispatchEvent(new HashChangeEvent("hashchange"));
}

// Updates the address without re-running the route (used while turning pages).
export function noteRoute(route) {
  history.replaceState(null, "", routeHref(route));
}

export function onRoute(callback) {
  const run = () => callback(parseRoute());
  window.addEventListener("hashchange", run);
  run();
}
