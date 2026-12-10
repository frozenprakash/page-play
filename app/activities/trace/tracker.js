// Follows a finger along the strokes of a numeral.
// Each stroke is a closely spaced line of points, and the finger must pass them in order.
// A point counts as passed when the finger comes within "reach" of it.
// Straying away from the line does nothing at all: the child just carries on from where they were.

const STEP = 0.5; // grid units; a fast finger is followed this finely between two reports of where it is

export function makeTracker(lines, reach) {
  let stroke = 0; // which stroke is being traced
  let passed = 0; // how many of its points have been passed
  let last = null; // where the finger was a moment ago

  function touch(x, y) {
    let moved = false;
    while (stroke < lines.length) {
      const [nextX, nextY] = lines[stroke][passed];
      if (Math.hypot(nextX - x, nextY - y) > reach) break;
      moved = true;
      passed += 1;
      if (passed === lines[stroke].length) {
        stroke += 1;
        passed = 0;
      }
    }
    return moved;
  }

  return {
    get stroke() {
      return stroke;
    },
    get passed() {
      return passed;
    },
    get done() {
      return stroke >= lines.length;
    },
    // The finger has left the pad. What has been traced stays.
    lift() {
      last = null;
    },
    // The finger is now at [x, y]. Answers true if that took it further along the numeral.
    move([x, y]) {
      const [fromX, fromY] = last || [x, y];
      const steps = Math.max(1, Math.ceil(Math.hypot(x - fromX, y - fromY) / STEP));
      let moved = false;
      for (let i = 1; i <= steps; i += 1) {
        const t = i / steps;
        if (touch(fromX + (x - fromX) * t, fromY + (y - fromY) * t)) moved = true;
      }
      last = [x, y];
      return moved;
    },
  };
}
