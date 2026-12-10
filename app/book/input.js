// Tells a tap from a sideways drag, and listens for the arrow keys.
// Knows nothing about books: it only reports what the finger did.
//
// handlers:
//   onTap(clientX, clientY)
//   onDragStart(clientX, clientY, dx) -> true to accept the drag
//   onDragMove(dx)                    dx = pixels moved since the finger went down
//   onDragEnd(velocityX)              pixels per millisecond, minus = leftwards
//   onKey(direction)                  +1 for ArrowRight, -1 for ArrowLeft

const TAP_MOVE = 8; // px
const TAP_TIME = 400; // ms
const TRAIL_TIME = 120; // ms of movement used to measure a fling

export function attachInput(element, handlers) {
  let pointer = null;

  function down(event) {
    if (pointer || !event.isPrimary || event.button > 0) return;
    pointer = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      time: event.timeStamp,
      mode: "pending", // pending -> drag | ignore
      trail: [],
    };
    try {
      element.setPointerCapture(event.pointerId);
    } catch {
      // The pointer is already gone. Nothing to capture.
    }
  }

  function move(event) {
    if (!pointer || event.pointerId !== pointer.id) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    if (pointer.mode === "pending") {
      if (Math.hypot(dx, dy) < TAP_MOVE) return;
      const sideways = Math.abs(dx) > Math.abs(dy);
      const accepted = sideways && handlers.onDragStart(pointer.x, pointer.y, dx);
      pointer.mode = accepted ? "drag" : "ignore";
    }
    if (pointer.mode !== "drag") return;
    const trail = pointer.trail;
    trail.push({ time: event.timeStamp, x: event.clientX });
    while (trail.length > 2 && event.timeStamp - trail[0].time > TRAIL_TIME) trail.shift();
    handlers.onDragMove(dx);
  }

  function velocity(trail, now) {
    if (trail.length < 2) return 0;
    const first = trail[0];
    const last = trail[trail.length - 1];
    if (now - last.time > 80 || last.time === first.time) return 0; // the finger had stopped
    return (last.x - first.x) / (last.time - first.time);
  }

  function up(event) {
    if (!pointer || event.pointerId !== pointer.id) return;
    const ended = pointer;
    pointer = null;
    if (ended.mode === "drag") {
      handlers.onDragEnd(event.type === "pointerup" ? velocity(ended.trail, event.timeStamp) : 0);
    } else if (
      ended.mode === "pending" &&
      event.type === "pointerup" &&
      event.timeStamp - ended.time < TAP_TIME
    ) {
      handlers.onTap(event.clientX, event.clientY);
    }
  }

  function key(event) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const direction = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!direction) return;
    const target = event.target;
    const typing = target && target.closest && target.closest("input, textarea, select, [contenteditable]");
    const hidden = element.getClientRects().length === 0;
    if (typing || hidden) return;
    handlers.onKey(direction);
  }

  element.addEventListener("pointerdown", down);
  element.addEventListener("pointermove", move);
  element.addEventListener("pointerup", up);
  element.addEventListener("pointercancel", up);
  window.addEventListener("keydown", key);

  return function detach() {
    element.removeEventListener("pointerdown", down);
    element.removeEventListener("pointermove", move);
    element.removeEventListener("pointerup", up);
    element.removeEventListener("pointercancel", up);
    window.removeEventListener("keydown", key);
    pointer = null;
  };
}
