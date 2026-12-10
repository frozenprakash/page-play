// Makes the tray of numbers for filling gaps, when the round does not give one.

import { shuffled } from "../shared/shuffle.js";

// The missing numbers plus two or three wrong ones from close by: one more, one less,
// ten more or ten less. Numbers already written on the board are not offered.
export function makeTray(gaps, shown) {
  const near = gaps
    .flatMap((n) => [n + 1, n - 1, n + 10, n - 10])
    .filter((n, at, all) => n >= 1 && n <= 100 && !gaps.includes(n) && !shown.includes(n) && all.indexOf(n) === at);
  return [...gaps, ...shuffled(near).slice(0, gaps.length > 2 ? 2 : 3)];
}
