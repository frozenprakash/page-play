// Keeps a set of equal square pictures as big as will fit the room they have.

// The biggest squares that let `count` things fit a box: how many in a row, and how big (px).
// `most` stops a few things from growing huge. When several ways give the same size,
// the squarest wins: five things make a 3 and a 2, not a tower of five.
// `rowsOf` (optional) is a row length to use if it costs little: rows of ten are easy to count.
export function bestGrid(count, width, height, most, rowsOf = 0) {
  const sizeWith = (columns) => Math.min(width / columns, height / Math.ceil(count / columns), most);
  const square = Math.ceil(Math.sqrt(count));
  let best = { columns: 1, size: 0 };
  for (let columns = 1; columns <= Math.max(1, count); columns += 1) {
    const size = sizeWith(columns);
    const bigger = size > best.size + 0.01;
    const sameButSquarer = size > best.size - 0.01 && columns <= square;
    if (bigger || sameButSquarer) best = { columns, size };
  }
  if (count > rowsOf && rowsOf > 0 && sizeWith(rowsOf) >= best.size * 0.9) return { columns: rowsOf, size: sizeWith(rowsOf) };
  return best;
}

// Sets --bit (the size of one thing) and --columns on `target`, so that `count()` things fit inside `room`.
// It fits again whenever the room changes size: the screen turned, a hint appeared, the styles arrived.
// Returns the fitting function, to call when the count changes.
export function keepGrid(api, target, room, count, most, rowsOf) {
  function fit() {
    const style = getComputedStyle(room);
    const width = room.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const height = room.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    if (width <= 0 || height <= 0) return;
    const { columns, size } = bestGrid(count(), width, height, most, rowsOf);
    target.style.setProperty("--bit", `${Math.floor(size * 10) / 10}px`);
    target.style.setProperty("--columns", String(columns));
  }
  const watcher = new ResizeObserver(fit);
  watcher.observe(room);
  api.onCleanup(() => watcher.disconnect());
  return fit;
}
