// Works out a round's number strip: which numbers are on it, and how they are laid out.

const MOST = 21; // tiles on one strip
const WIDE_ROW = 7; // tiles in a row when numbers may have two or three digits; each is 44 px or more on a phone

// The numbers on the strip, in order: low, low + by, ... up to high.
// With no `strip` it runs from 1 to `upTo`, which is 10 unless the hops need 20.
export function stripNumbers(round) {
  const by = Math.max(1, round.by || 1);
  const far = round.from + (round.direction === "back" ? -1 : 1) * round.hops * by;
  const [low, high] = round.strip || [1, round.upTo || (Math.max(round.from, far) > 10 ? 20 : 10)];
  const numbers = [];
  for (let n = low; n <= high && numbers.length < MOST; n += by) numbers.push(n);
  return numbers;
}

// How `count` tiles are set out. The plain strips of 1 to 10 and 1 to 20 keep their rows of ten.
// A strip with `strip` or `by` has wider tiles, in rows as even as they can be.
export function stripLayout(round, count) {
  const wide = Boolean(round.strip || round.by);
  const rows = Math.ceil(count / (wide ? WIDE_ROW : 10));
  return { wide, rows, columns: wide ? Math.ceil(count / rows) : 10 };
}
