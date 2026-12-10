// Where the numbers sit in the "scatter" layout.
// Each number gets its own cell of a grid and is nudged a little inside it, so none overlap.
// The places are worked out from the numbers themselves: the same round always looks the same.

// Room a number needs, as a percentage of the square's side.
const TILE = 21;
const SMALL_TILE = 15; // more than sixteen numbers are drawn smaller (see .is-crowded in style.css)

// Repeatable "random" numbers from 0 to 1, started from a seed.
function repeatable(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

// True if the cells only ever go forwards, or only ever backwards, in reading order.
function inReadingOrder(cells) {
  const rising = cells.every((cell, i) => i === 0 || cell > cells[i - 1]);
  const falling = cells.every((cell, i) => i === 0 || cell < cells[i - 1]);
  return rising || falling;
}

// One { x, y } per number, as percentages of the square, in the order the numbers are given.
export function scatterSpots(numbers) {
  const random = repeatable(numbers.reduce((seed, n) => Math.imul(seed ^ n, 16777619), 0x811c9dc5));
  const side = Math.max(3, Math.ceil(Math.sqrt(numbers.length)));
  const cell = 100 / side;
  const nudge = Math.max(0, (cell - (numbers.length > 16 ? SMALL_TILE : TILE)) / 2);

  const cells = Array.from({ length: side * side }, (_, i) => i);
  for (let i = cells.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [cells[i], cells[j]] = [cells[j], cells[i]];
  }
  const chosen = cells.slice(0, numbers.length);
  if (inReadingOrder(chosen)) [chosen[0], chosen[1]] = [chosen[1], chosen[0]];

  return chosen.map((at) => ({
    x: +(((at % side) + 0.5) * cell + (random() * 2 - 1) * nudge).toFixed(1),
    y: +((Math.floor(at / side) + 0.5) * cell + (random() * 2 - 1) * nudge).toFixed(1),
  }));
}
