// The canvases the caller paints on, made when first needed and dropped when
// the book has moved away from them. The 3D view hangs a texture on each one.

import { PAGE_ASPECT } from "./layout.js";

const PAPER = "#fffdf7";

// Canvas size for one face: 768x1024, or smaller on a phone with little memory.
export function pickFaceSize() {
  const weak = typeof navigator !== "undefined" && navigator.deviceMemory <= 2;
  const height = weak ? 768 : 1024;
  return { width: height * PAGE_ASPECT, height };
}

// onCreate(entry) and onDrop(entry) let a view attach and free its own
// resources (a texture). An entry is { index, canvas, ... }.
export function createFaceCache({ size, drawFace, onCreate, onDrop }) {
  const entries = new Map();

  function paint(entry) {
    const ctx = entry.canvas.getContext("2d");
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, entry.canvas.width, entry.canvas.height);
    try {
      drawFace(entry.index, entry.canvas);
    } catch (error) {
      console.error(`book: drawFace(${entry.index}) failed`, error);
    }
  }

  return {
    has: (index) => entries.has(index),

    // The entry for a face, painted on first use.
    get(index) {
      let entry = entries.get(index);
      if (!entry) {
        const canvas = document.createElement("canvas");
        canvas.width = size.width;
        canvas.height = size.height;
        entry = { index, canvas };
        paint(entry);
        if (onCreate) onCreate(entry);
        entries.set(index, entry);
      }
      return entry;
    },

    // Paint a face again if it is in the cache. Returns its entry, or null.
    redraw(index) {
      const entry = entries.get(index);
      if (!entry) return null;
      paint(entry);
      return entry;
    },

    // Drop every face that is not in this list.
    keepOnly(indexes) {
      const keep = new Set(indexes);
      for (const [index, entry] of entries) {
        if (keep.has(index)) continue;
        if (onDrop) onDrop(entry);
        entries.delete(index);
      }
    },

    destroy() {
      this.keepOnly([]);
    },
  };
}
