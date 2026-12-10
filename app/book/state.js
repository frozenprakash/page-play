// Where the book is open: the layout, the position, and telling the caller
// when the readable faces change. Shared by the 3D and the flat view.

import { makeLayout, pickLayoutKind, clamp } from "./layout.js";

export function createState({ faceCount, startFace, onChange }) {
  let layout = makeLayout("single", faceCount);
  let anchor = clamp(Math.round(startFace) || 0, 0, faceCount - 1); // the face to keep in view
  let pos = layout.posForFace(anchor);
  let told = null;
  let queued = false;
  let stopped = false;

  // Always tells the caller a moment later (a microtask), never inside the
  // call that moved the book, and never twice for the same faces.
  function announce() {
    if (queued) return;
    queued = true;
    queueMicrotask(() => {
      queued = false;
      if (stopped) return;
      const faces = layout.visibleAt(pos);
      const key = faces.join(",");
      if (key === told) return;
      told = key;
      onChange(faces);
    });
  }

  return {
    get layout() {
      return layout;
    },
    get pos() {
      return pos;
    },
    get visible() {
      return layout.visibleAt(pos);
    },

    // Remember which face the caller asked for, so a layout change keeps it.
    aim(face) {
      anchor = clamp(face, 0, faceCount - 1);
    },

    setPos(p) {
      pos = clamp(p, 0, layout.maxPos);
      const faces = layout.visibleAt(pos);
      if (!faces.includes(anchor)) anchor = faces[0];
      announce();
    },

    // Re-pick the layout for a container of this size. True if it changed.
    setShape(width, height) {
      const kind = pickLayoutKind(width, height);
      if (kind === layout.kind) {
        announce();
        return false;
      }
      layout = makeLayout(kind, faceCount);
      pos = layout.posForFace(anchor);
      announce();
      return true;
    },

    stop() {
      stopped = true;
    },
  };
}
