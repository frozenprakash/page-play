// The book viewer. This is the only file the rest of the app imports.
// It picks the 3D or the flat view and gives both the same small API.
// It knows nothing about lessons: the caller paints every face.
//
//   const book = createBook(container, { faceCount, drawFace, ... });
//   See README.md for the options and methods.

import { createState } from "./state.js";
import { pickFaceSize } from "./faces.js";
import { clamp } from "./layout.js";
import { createBook3D } from "./book-3d.js";
import { createBookFlat } from "./book-flat.js";

const STYLE_URL = new URL("./style.css", import.meta.url).href;
const noop = () => {};

function addStyleOnce() {
  if (document.querySelector("link[data-pp-book]")) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = STYLE_URL;
  link.dataset.ppBook = "";
  document.head.appendChild(link);
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// Try WebGL on a throwaway canvas, so a device without it never logs an error.
function webglWorks() {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) return false;
    const lose = gl.getExtension("WEBGL_lose_context");
    if (lose) lose.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function createBook(container, options = {}) {
  const { faceCount, startFace = 0, drawFace, mode = "auto" } = options;
  const { onFaceTap = noop, onChange = noop, onTurn = noop, onSlide = noop, onDrop = noop } = options;
  if (!(container instanceof Element)) throw new TypeError("createBook: container must be an element");
  if (!Number.isInteger(faceCount) || faceCount < 1) throw new TypeError("createBook: faceCount must be 1 or more");
  if (typeof drawFace !== "function") throw new TypeError("createBook: drawFace must be a function");

  addStyleOnce();
  const root = document.createElement("div");
  root.className = "pp-book";
  root.style.cssText = "position:relative;width:100%;height:100%;overflow:hidden;touch-action:pan-y";
  container.appendChild(root);

  const state = createState({ faceCount, startFace, onChange });
  const parts = { root, state, drawFace, onFaceTap, onTurn, onSlide, onDrop, faceSize: pickFaceSize() };

  let view = null;
  const want3d = mode === "3d" || (mode !== "flat" && !prefersReducedMotion());
  if (want3d && webglWorks()) {
    try {
      view = createBook3D(parts);
    } catch (error) {
      console.warn("book: 3D view failed, using the flat view", error);
      root.replaceChildren();
    }
  }
  if (!view) view = createBookFlat(parts);
  root.dataset.kind = view.kind;

  const observer = new ResizeObserver(() => view.resize());
  observer.observe(root);
  let alive = true;

  return {
    kind: view.kind,

    get visibleFaces() {
      return state.visible;
    },

    goTo(faceIndex, { animate = true } = {}) {
      if (!alive || !Number.isFinite(faceIndex)) return;
      const face = clamp(Math.round(faceIndex), 0, faceCount - 1);
      view.turnTo(state.layout.posForFace(face), animate, face);
    },

    next() {
      if (alive) view.nudge(1);
    },

    prev() {
      if (alive) view.nudge(-1);
    },

    redraw(faceIndex) {
      if (alive) view.redraw(faceIndex);
    },

    resize() {
      if (alive) view.resize();
    },

    destroy() {
      if (!alive) return;
      alive = false;
      observer.disconnect();
      state.stop();
      view.destroy();
      root.remove();
    },
  };
}
