// Keeps a tray's contents small enough to fit inside it.
// It lowers a CSS size on `outer`, step by step, until `inner` fits.

const STEP = 4; // px

export function keepFitting(api, outer, inner, { name, biggest, smallest }) {
  function fit() {
    let size = biggest;
    outer.style.setProperty(name, `${size}px`);
    const tooBig = () => inner.offsetHeight > outer.clientHeight || inner.scrollWidth > inner.clientWidth;
    while (size > smallest && outer.clientHeight > 0 && tooBig()) {
      size -= STEP;
      outer.style.setProperty(name, `${size}px`);
    }
  }

  // Fit again when the tray changes size: the screen turned, or the styles have just loaded.
  const watcher = new ResizeObserver(fit);
  watcher.observe(outer);
  api.onCleanup(() => watcher.disconnect());
  return fit;
}
