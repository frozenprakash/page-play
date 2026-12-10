// Lets an engine load the style.css that sits beside it, once.

const loaded = new Set();

export function useStyle(moduleUrl, file = "style.css") {
  const href = new URL(file, moduleUrl).href;
  if (loaded.has(href)) return;
  loaded.add(href);
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = href;
  document.head.append(link);
}
