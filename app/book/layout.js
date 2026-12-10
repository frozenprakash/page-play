// Pure maths for the two layouts. No DOM, no three.js.
//
// A "position" is the number of sheets already turned.
//   spread: sheet k carries face 2k on its front (right-hand page) and face
//           2k+1 on its back (left-hand page). Position p shows faces 2p-1 and 2p.
//   single: every face is the front of its own sheet. Position p shows face p.

export const PAGE_ASPECT = 3 / 4; // width / height of one face

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// "Clearly wider than tall" gets the open book; everything else gets one page.
export function pickLayoutKind(width, height) {
  return width >= height * 1.2 ? "spread" : "single";
}

export function makeLayout(kind, faceCount) {
  const spread = kind === "spread";
  const sheetCount = spread ? Math.ceil(faceCount / 2) : faceCount;
  const maxPos = spread ? Math.floor(faceCount / 2) : faceCount - 1;
  const valid = (face) => (face >= 0 && face < faceCount ? face : -1);

  const layout = {
    kind,
    spread,
    sheetCount,
    maxPos,

    // Face on the front / back of sheet k, or -1 for blank paper.
    frontFace: (k) => (k < 0 || k >= sheetCount ? -1 : valid(spread ? 2 * k : k)),
    backFace: (k) => (spread && k >= 0 && k < sheetCount ? valid(2 * k + 1) : -1),

    // The position at which this face can be read.
    posForFace: (face) => clamp(spread ? Math.floor((face + 1) / 2) : face, 0, maxPos),

    // Faces readable at position p: one or two, left to right.
    visibleAt(p) {
      if (!spread) return [p];
      return [2 * p - 1, 2 * p].filter((face) => valid(face) >= 0);
    },

    // Every face readable within `turns` page turns of position p.
    facesNear(p, turns) {
      const faces = [];
      const from = clamp(p - turns, 0, maxPos);
      const to = clamp(p + turns, 0, maxPos);
      for (let q = from; q <= to; q++) faces.push(...layout.visibleAt(q));
      return faces;
    },
  };
  return layout;
}
