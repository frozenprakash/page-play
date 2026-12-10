// Shows a thing moving: it is already in its new place, and glides there from where it was.

// `from` is the box on the screen the thing has left (from getBoundingClientRect).
export function fly(node, from) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const to = node.getBoundingClientRect();
  if (!to.width || !from?.width) return;
  const start = `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})`;
  node.animate(
    [
      { transform: start, transformOrigin: "0 0" },
      { transform: "none", transformOrigin: "0 0" },
    ],
    { duration: 280, easing: "ease-out" }
  );
}
