// Turns the few grid points of a stroke into a smooth, closely spaced line,
// used both to draw the stroke and to follow the finger along it.

const SPACING = 0.4; // grid units between neighbouring points of the finished line

const same = (a, b) => a[0] === b[0] && a[1] === b[1];

// Cuts a stroke into runs at its corners (the points written twice).
function runsOf(points) {
  const runs = [[points[0]]];
  for (let i = 1; i < points.length; i += 1) {
    if (same(points[i], points[i - 1])) runs.push([points[i]]);
    else runs.at(-1).push(points[i]);
  }
  return runs;
}

// One smooth curve through every point of a run (a Catmull-Rom spline).
// A run that ends where it began is a loop, and stays smooth across the join.
function smooth(run) {
  const end = run.length - 1;
  const loop = end > 2 && same(run[0], run[end]);
  const at = (i) => {
    if (i < 0) return loop ? run[end - 1] : run[0];
    if (i > end) return loop ? run[1] : run[end];
    return run[i];
  };
  const line = [run[0]];
  for (let i = 0; i < end; i += 1) {
    const [a, b, c, d] = [at(i - 1), run[i], run[i + 1], at(i + 2)];
    const steps = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / SPACING);
    for (let step = 1; step <= steps; step += 1) {
      const t = step / steps;
      line.push(
        [0, 1].map(
          (k) =>
            0.5 *
            (2 * b[k] +
              (c[k] - a[k]) * t +
              (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
              (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)
        )
      );
    }
  }
  return line;
}

// The whole stroke as one closely spaced line of [x, y] points.
export function strokeLine(points) {
  return runsOf(points).flatMap((run, i) => smooth(run).slice(i ? 1 : 0));
}

// A line as the "d" of an SVG path.
export function pathOf(line) {
  if (line.length < 2) return "";
  return "M" + line.map(([x, y]) => `${+x.toFixed(2)} ${+y.toFixed(2)}`).join("L");
}

// The piece of a line between two distances from its first point. Null if the line is too short.
export function pieceOf(line, from, to) {
  const piece = [];
  let travelled = 0;
  for (let i = 1; i < line.length; i += 1) {
    travelled += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
    if (travelled >= from) piece.push(line[i]);
    if (travelled >= to) return piece;
  }
  return null;
}
