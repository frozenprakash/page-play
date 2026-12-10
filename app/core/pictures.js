// Finds and loads the shared pictures by their simple names ("bird", "mango").

import { el } from "./dom.js";

const BASE = new URL("../../assets/shared/pictures/", import.meta.url);
const cache = new Map();

export function pictureUrl(name) {
  return new URL(`${name}.svg`, BASE).href;
}

// An <img> for use in normal page elements.
export function pictureEl(name, extraClass = "") {
  return el("img", {
    class: `pic ${extraClass}`.trim(),
    src: pictureUrl(name),
    alt: name.replaceAll("-", " "),
    draggable: "false",
  });
}

// A loaded image, for drawing on a canvas. Resolves to null if it is missing.
export function loadPicture(name) {
  if (!cache.has(name)) {
    cache.set(
      name,
      new Promise((resolve) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => resolve(null);
        image.src = pictureUrl(name);
      })
    );
  }
  return cache.get(name);
}
