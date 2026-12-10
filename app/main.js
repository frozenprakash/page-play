// Starts the site and swaps screens when the address changes.

import { onRoute } from "./core/router.js";
import { loadVoiceIndex, stopSpeaking } from "./core/audio.js";
import { showShelf } from "./views/shelf.js";

const root = document.getElementById("app");

function notice(text) {
  const line = document.createElement("p");
  line.className = "notice";
  line.textContent = text;
  return line;
}
let leave = () => {};
let turn = 0;

async function show(route) {
  const mine = (turn += 1);
  leave();
  leave = () => {};
  stopSpeaking();

  let cleanup = () => {};
  try {
    if (route.view === "book") {
      const { showBook } = await import("./views/book-view.js");
      cleanup = await showBook(root, route.bookId, route.page);
    } else if (route.view === "play") {
      const { showPlay } = await import("./views/play-view.js");
      cleanup = await showPlay(root, route.bookId, route.page);
    } else {
      cleanup = await showShelf(root);
    }
  } catch (error) {
    // Most often: no internet the first time the book is opened.
    console.error(error);
    root.replaceChildren(notice("This could not be opened. Check the internet and try again."));
  }

  // A newer screen may have started while this one was loading.
  if (mine === turn) leave = cleanup;
  else cleanup();
}

loadVoiceIndex();
onRoute(show);
