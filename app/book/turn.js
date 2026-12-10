// The turn in progress, for the 3D view: which sheet is moving, how far it
// has gone, and whether a finger or an animation is driving it.
//
// view = { a, b, t }: sheets below `a` lie on the left, sheets from `b` on lie
// on the right, and one moving sheet (front = front of a, back = back of b-1)
// is `t` of the way over. An ordinary turn has b = a + 1. A far jump turns
// everything between a and b as one thick sheet, so it is a single flip.

import { clamp } from "./layout.js";

const TURN_MS = 620;
const FLING = 0.35; // px per ms that counts as a flick

// In the single layout a sheet is out of sight (and faded away) once it has
// swung this far, so its turn ends here instead of at 1.
export const SINGLE_END = 0.62;

const easeInOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const easeOut = (k) => 1 - Math.pow(1 - k, 3);

export function createTurner({ state, getPagePx, requestRender, onSettle, onTurn, onSlide, onDrop }) {
  const view = { a: 0, b: 1, t: 0, grabV: -0.3 };
  let anim = null;
  let drag = null;

  const end = () => (state.layout.spread ? 1 : SINGLE_END); // t of a finished turn

  // The held spot swings round the spine in an arc, so equal finger steps are
  // not equal steps of turn. These convert between "how far the finger has
  // slid" (0 to 1) and t, so that the page stays under the finger.
  const slideToTurn = (slide) =>
    state.layout.spread
      ? Math.acos(1 - 2 * slide) / Math.PI
      : (SINGLE_END * Math.acos(1 - slide) * 2) / Math.PI;
  const turnToSlide = (turn) =>
    state.layout.spread
      ? (1 - Math.cos(Math.PI * turn)) / 2
      : 1 - Math.cos((Math.PI / 2) * Math.min(1, turn / SINGLE_END));

  function rest() {
    anim = null;
    drag = null;
    view.a = state.pos;
    view.b = state.pos + 1;
    view.t = 0;
    view.grabV = -0.3;
  }

  // The moving sheet has landed: turned over (done) or back where it was.
  function commit(done) {
    state.setPos(done ? view.b : view.a);
    rest();
    onSettle();
    requestRender();
  }

  function animate(to, duration, ease) {
    anim = { from: view.t, to, start: 0, duration, ease };
    requestRender();
  }

  // Finish whatever is going on, at once.
  function settle() {
    if (anim) commit(anim.to > 0);
    else if (drag) commit(drag.slide > 0.5);
  }

  function turnTo(target, animated = true, face) {
    settle();
    if (face !== undefined) state.aim(face);
    target = clamp(target, 0, state.layout.maxPos);
    const from = state.pos;
    if (target === from) return;
    if (!animated) {
      state.setPos(target);
      rest();
      onSettle();
      requestRender();
      return;
    }
    onTurn();
    const forward = target > from;
    view.a = forward ? from : target;
    view.b = forward ? target : from;
    view.t = forward ? 0 : end();
    animate(forward ? end() : 0, TURN_MS * end(), easeInOut);
  }

  return {
    view,
    rest,
    turnTo,

    // One page on or back from wherever the book is heading.
    nudge(direction) {
      settle();
      turnTo(state.pos + direction);
    },

    get busy() {
      return Boolean(anim || drag) || view.t !== 0;
    },

    // Move the animation on. True while there is more to come.
    step(now) {
      if (!anim) return false;
      if (!anim.start) anim.start = now;
      const k = Math.min(1, (now - anim.start) / anim.duration);
      view.t = anim.from + (anim.to - anim.from) * anim.ease(k);
      if (k < 1) return true;
      commit(anim.to > 0);
      return false;
    },

    // grabX: px from the spine to the finger (minus = left of it).
    // grabV: height of the finger on the page, -0.5 to 0.5.
    // dx: how far the finger has already moved; its sign picks the direction.
    dragStart(grabX, grabV, dx) {
      if (anim) {
        anim = null; // catch the page that is already moving
      } else {
        const pos = state.pos;
        if (dx < 0 && pos < state.layout.maxPos) {
          view.a = pos;
          view.b = pos + 1;
          view.t = 0;
        } else if (dx > 0 && pos > 0) {
          view.a = pos - 1;
          view.b = pos;
          view.t = end();
        } else {
          return false;
        }
      }
      // A whole turn takes as much finger travel as the held spot has to go.
      const onPage = view.t < 0.5 ? grabX > 0 : grabX < 0;
      const reach = onPage ? Math.abs(grabX) : 0;
      const page = getPagePx();
      const span = state.layout.spread
        ? clamp(2 * reach, 0.8 * page, 2 * page)
        : clamp(reach, 0.5 * page, page);
      const slide = turnToSlide(view.t);
      drag = { from: slide, slide, span, dx };
      view.grabV = clamp(grabV, -0.5, 0.5);
      return true;
    },

    dragMove(dx) {
      if (!drag) return;
      const before = drag.slide;
      drag.slide = clamp(drag.from - (dx - drag.dx) / drag.span, 0, 1);
      if (drag.slide !== before) onSlide(Math.abs(drag.slide - before));
      view.t = slideToTurn(drag.slide);
      requestRender();
    },

    // Let go: a flick decides; otherwise past halfway goes over, less goes back.
    dragEnd(velocityX) {
      if (!drag) return;
      const over = velocityX < -FLING || (velocityX <= FLING && drag.slide > 0.5);
      const rest = Math.abs((over ? 1 : 0) - drag.slide); // how far it still has to go
      drag = null;
      const to = over ? end() : 0;
      const duration = view.t === to ? 0 : Math.max(160, TURN_MS * 0.8 * Math.abs(to - view.t));
      const turned = (over ? view.b : view.a) !== state.pos; // going over, not falling back
      onDrop({ rest, seconds: duration / 1000, turned });
      if (duration) animate(to, duration, easeOut);
      else commit(over);
    },
  };
}
