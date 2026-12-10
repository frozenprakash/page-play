// Lets a finger (or mouse) either tap an element or drag it about.
// The element follows the finger while dragged and springs back when let go;
// whoever uses this decides in onDrop what the drop meant.

const SLOP = 8; // a finger must move this many pixels before a tap becomes a drag
const CLICK_GAP = 350; // a click this soon after a drag belongs to that drag

export function makeDraggable(node, { canMove, onTap, onStart, onMove, onDrop }) {
  let start = null; // { id, x, y } of the finger that is down
  let dragging = false;
  let draggedAt = -Infinity;

  function finish(event, dropped) {
    if (!start || event.pointerId !== start.id) return;
    start = null;
    if (!dragging) return;
    dragging = false;
    draggedAt = event.timeStamp;
    node.classList.remove("is-dragging");
    node.style.transform = "";
    onDrop(dropped ? { x: event.clientX, y: event.clientY } : null);
  }

  node.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || !canMove()) return;
    start = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });

  node.addEventListener("pointermove", (event) => {
    if (!start || event.pointerId !== start.id) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (!dragging) {
      if (Math.hypot(dx, dy) < SLOP) return;
      dragging = true;
      node.setPointerCapture(event.pointerId);
      node.classList.add("is-dragging");
      onStart();
    }
    node.style.transform = `translate(${dx}px, ${dy}px) scale(1.12)`;
    onMove({ x: event.clientX, y: event.clientY });
  });

  node.addEventListener("pointerup", (event) => finish(event, true));
  node.addEventListener("pointercancel", (event) => finish(event, false));

  node.addEventListener("click", (event) => {
    if (event.timeStamp - draggedAt < CLICK_GAP) return;
    onTap();
  });
}
