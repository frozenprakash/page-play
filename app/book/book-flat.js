// The flat view: the same canvases as plain page elements, side by side or
// alone, with a short slide and fade between positions. No WebGL needed.

import { createFaceCache } from "./faces.js";
import { attachInput } from "./input.js";
import { PAGE_ASPECT, clamp } from "./layout.js";

const SWIPE = 40; // px of sideways drag that turns the page
const FLING = 0.35; // px per ms
const LEAVE_MS = 300; // matches the transition in style.css

export function createBookFlat({ root, state, faceSize, drawFace, onFaceTap, onTurn }) {
  const faces = createFaceCache({ size: faceSize, drawFace });
  const stage = document.createElement("div");
  stage.className = "pp-flat";
  stage.style.cssText = "position:absolute;inset:0;display:grid;place-items:center";
  root.appendChild(stage);

  let leaf = null; // the pages on show
  let pageW = 0;
  let pageH = 0;
  let sizeKey = "";
  let dragDx = 0;
  const timers = new Set();

  function sizeCanvas(canvas) {
    canvas.style.width = `${pageW}px`;
    canvas.style.height = `${pageH}px`;
  }

  // Show the current position. direction: +1 came from the right, -1 from the
  // left, 0 no movement (first show, resize, jump without animation).
  function show(direction) {
    const next = document.createElement("div");
    next.className = "pp-flat-leaf";
    next.style.cssText = "grid-area:1/1;display:flex";
    for (const face of state.visible) {
      const canvas = faces.get(face).canvas;
      canvas.dataset.face = face;
      canvas.style.display = "block";
      sizeCanvas(canvas);
      next.appendChild(canvas);
    }
    const old = leaf;
    leaf = next;
    if (old && direction) {
      old.classList.add("pp-leaving", direction > 0 ? "pp-off-left" : "pp-off-right");
      const timer = setTimeout(() => {
        timers.delete(timer);
        old.remove();
      }, LEAVE_MS);
      timers.add(timer);
      next.classList.add(direction > 0 ? "pp-off-right" : "pp-off-left");
      stage.appendChild(next);
      next.getBoundingClientRect(); // let the starting place take hold
      next.classList.remove("pp-off-right", "pp-off-left");
    } else {
      if (old) old.remove();
      stage.appendChild(next);
    }
    faces.keepOnly(state.layout.facesNear(state.pos, 2));
  }

  function turnTo(target, animated = true, face) {
    if (face !== undefined) state.aim(face);
    target = clamp(target, 0, state.layout.maxPos);
    const from = state.pos;
    if (target === from) return;
    state.setPos(target);
    if (animated) onTurn();
    show(animated ? Math.sign(target - from) : 0);
  }

  const nudge = (direction) => turnTo(state.pos + direction);

  function resize() {
    const width = root.clientWidth;
    const height = root.clientHeight;
    const key = `${width}x${height}`;
    if (!width || !height || key === sizeKey) return;
    sizeKey = key;
    state.setShape(width, height);
    const pages = state.layout.spread ? 2 : 1;
    const air = pages === 2 ? 0.92 : 1; // a little room around the open book
    pageH = Math.floor(Math.min(height, width / (pages * PAGE_ASPECT)) * air);
    pageW = Math.floor(pageH * PAGE_ASPECT);
    show(0);
  }

  const detachInput = attachInput(root, {
    onTap(x, y) {
      const hit = document.elementFromPoint(x, y);
      const canvas = hit && leaf && leaf.contains(hit) ? hit.closest("canvas") : null;
      if (canvas) onFaceTap(Number(canvas.dataset.face));
    },
    onDragStart: () => true,
    onDragMove(dx) {
      dragDx = dx;
    },
    onDragEnd(velocityX) {
      if (dragDx < -SWIPE || velocityX < -FLING) nudge(1);
      else if (dragDx > SWIPE || velocityX > FLING) nudge(-1);
      dragDx = 0;
    },
    onKey: nudge,
  });

  resize();

  return {
    kind: "flat",
    resize,
    turnTo,
    nudge,
    redraw: (face) => void faces.redraw(face),

    destroy() {
      detachInput();
      for (const timer of timers) clearTimeout(timer);
      faces.destroy();
      stage.remove();
    },
  };
}
