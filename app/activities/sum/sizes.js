// How much room each thing in the model needs, in "units".
// One unit is one picture, one hand, one dice face, one bead, one box of a ten-frame
// or one bundle of ten sticks.

// For each kind: how wide a sign and the question box are (in units), how many units
// fit on one line before it is split in two, and the biggest a unit may be (in px).
export const SCALES = {
  picture: { sign: 0.75, ask: 1.25, line: 8.5, cap: 56 },
  fingers: { sign: 0.75, ask: 1.25, line: 5.5, cap: 88 },
  dots: { sign: 0.75, ask: 1.25, line: 5.5, cap: 78 },
  beads: { sign: 1.2, ask: 2, line: 14, cap: 30 },
  tenframe: { sign: 1.2, ask: 2, line: 12, cap: 34 },
  bundles: { sign: 0.75, ask: 1.25, line: 6, cap: 50 },
};

// The most that one drawing can show. A bigger number is shown as two drawings.
export const MOST_IN_ONE = { fingers: 10, dots: 10, beads: 100, tenframe: 100, bundles: 100 };

// Columns for a group of pictures. `tight` keeps it narrow, for two groups on one line.
export function columnsFor(count, tight) {
  if (tight) return count <= 3 ? count : Math.min(5, Math.ceil(Math.sqrt(count)));
  if (count <= 5) return count;
  return count <= 10 ? Math.ceil(count / 2) : 5;
}

// The size of an item drawn by the shared code, as { units, rows }.
// These follow the shapes drawn in ../shared (hands.js, dots.js, beads.js, tenframe.js).
const DRAWN = {
  // Above 5 fingers a second hand is drawn; above 9 dots a second face.
  fingers: (count) => ({ units: count > 5 ? 2 : 1, rows: 1 }),
  dots: (count) => ({ units: count > 9 ? 2 : 1, rows: 1 }),
  // Ten beads to a row, with a little string showing at each end.
  beads: (count) => ({ units: Math.min(10, Math.max(count, 3)) + 0.8, rows: 1.2 * Math.max(1, Math.ceil(count / 10)) }),
  // A frame is 5 boxes across and 2 down; a second frame goes under the first.
  tenframe: (count) => {
    const frames = Math.max(1, Math.ceil(count / 10));
    return { units: 5.2, rows: frames * 2.2 + (frames - 1) * 0.4 };
  },
};

const BUNDLE = 38; // how wide ../shared/bundles.js draws one bundle

// `item` is the drawing itself. Bundles wrap onto more rows in their own way,
// so their size is read from the drawing instead of being worked out again here.
export function drawnSize(kind, count, item) {
  if (kind !== "bundles") return DRAWN[kind](count);
  const { width, height } = item.querySelector("svg").viewBox.baseVal;
  return { units: width / BUNDLE, rows: height / BUNDLE };
}
