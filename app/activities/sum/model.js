// Shows the two numbers of a sum as things to count: pictures, fingers, dots, beads, a ten-frame,
// bundles of ten, or (for multiplying) equal groups.
// Everything is measured in "units" (see sizes.js), so style.css can pick the biggest
// unit size that still fits the screen.

import { renderItem } from "../shared/items.js";
import { SCALES, MOST_IN_ONE, columnsFor, drawnSize } from "./sizes.js";

// Every maker below returns a piece: { node, units, rows }.

function signPiece(el, text, scale) {
  return { node: el("span", { class: "sum-sign", text }), units: scale.sign, rows: 1 };
}

function askPiece(el, scale) {
  return { node: el("span", { class: "sum-part sum-ask", text: "?" }), units: scale.ask, rows: 1 };
}

// An empty dashed box: "none".
function nonePiece(el) {
  return { node: el("span", { class: "sum-part sum-none" }), units: 1, rows: 1 };
}

// A group of pictures. The last `gone` of them are crossed out.
function picturePiece(el, name, count, { gone = 0, tight = false } = {}) {
  if (count === 0) return nonePiece(el);
  const columns = columnsFor(count, tight);
  const group = el("span", { class: "sum-part sum-pics", style: `--n:${columns}` });
  for (let i = 0; i < count; i += 1) {
    const cell = el("span", { class: i >= count - gone ? "sum-cell is-gone" : "sum-cell" }, renderItem({ picture: name }));
    group.append(cell);
  }
  return { node: group, units: columns, rows: Math.ceil(count / columns) };
}

// One item drawn by the shared code: fingers, dots, beads, a ten-frame or bundles. `taken` crosses it out.
function drawnPiece(el, kind, value, taken = false) {
  const item = renderItem({ [kind]: value });
  const size = drawnSize(kind, [].concat(value).reduce((total, n) => total + n, 0), item);
  const node = el("span", { class: taken ? "sum-part is-taken" : "sum-part", style: `--n:${size.units}` }, item);
  return { node, ...size };
}

// A number as a list of pieces. Hands and dice faces stop at ten, so 12 is shown as 10 and 2.
function numberPieces(el, sum, count, options = {}) {
  if (sum.kind === "picture") return [picturePiece(el, sum.picture, count, options)];
  if (sum.kind === "bundles" && count === 0) return [nonePiece(el)]; // no sticks at all would show as nothing
  const most = MOST_IN_ONE[sum.kind];
  if (count <= most) return [drawnPiece(el, sum.kind, count, options.taken)];
  return [drawnPiece(el, sum.kind, most, options.taken), drawnPiece(el, sum.kind, count - most, options.taken)];
}

// "Find the total": both numbers are shown. Returns groups of pieces; each group stays on one line.
function totalGroups(el, sum, scale) {
  const { kind, a, b } = sum;
  // A sign, or just its space when signs are not shown yet, so two groups never run together.
  const op = signPiece(el, sum.signs ? sum.op : "", scale);
  // Tens and ones: the second number goes under the first when both will not fit on a line,
  // the way a sum is written in columns. Sticks taken away are crossed out.
  if (kind === "bundles") return [numberPieces(el, sum, a), [op, ...numberPieces(el, sum, b, { taken: sum.minus })]];
  const stringOrFrame = kind === "beads" || kind === "tenframe";
  if (!sum.minus) {
    // One bead string or ten-frame shows both parts, in two colours.
    if (stringOrFrame) return [[drawnPiece(el, kind, [a, b])]];
    return [[...numberPieces(el, sum, a, { tight: true }), op, ...numberPieces(el, sum, b, { tight: true })]];
  }
  if (kind === "picture") return [[picturePiece(el, sum.picture, a, { gone: b })]];
  if (!stringOrFrame) return [[...numberPieces(el, sum, a), op, ...numberPieces(el, sum, b, { taken: true })]];
  // Taking away from beads or a ten-frame: what stays, then what goes, crossed out.
  const kept = sum.result > 0 || b === 0 ? [drawnPiece(el, kind, sum.result)] : null;
  const gone = b > 0 ? [drawnPiece(el, kind, b, true)] : null;
  return [kept, gone].filter(Boolean);
}

// "Find the hidden part": the first number, a question box, then the result.
// The hidden number is never drawn, so it cannot simply be counted.
function partGroups(el, sum, scale) {
  let tight = false;
  if (sum.kind === "picture") {
    const oneLine = columnsFor(sum.a, true) + columnsFor(sum.result, true) + 2 * scale.sign + scale.ask;
    tight = oneLine <= scale.line;
  }
  return [
    [...numberPieces(el, sum, sum.a, { tight }), signPiece(el, sum.signs ? sum.op : "", scale), askPiece(el, scale)],
    [signPiece(el, sum.signs ? "=" : "→", scale), ...numberPieces(el, sum, sum.result, { tight })],
  ];
}

function lineOf(el, pieces) {
  return {
    node: el("div", { class: "sum-line" }, pieces.map((piece) => piece.node)),
    units: pieces.reduce((total, piece) => total + piece.units, 0),
    rows: Math.max(...pieces.map((piece) => piece.rows)),
  };
}

// Multiplying: `a` equal groups of `b`, or `a` rows of `b`. The shared code draws the whole
// picture; style.css only makes it fit the room.
function timesModel(el, sum) {
  const item =
    sum.kind === "array"
      ? { array: { of: sum.picture, rows: sum.a, columns: sum.b } }
      : { groups: { of: sum.picture, each: sum.b, times: sum.a, holder: sum.holder } };
  return el("div", { class: "sum-model kind-times" }, renderItem(item));
}

// The whole model, or null when the sum is shown with numbers alone.
export function buildModel(el, sum) {
  if (sum.kind === "numbers") return null;
  if (sum.kind === "groups" || sum.kind === "array") return timesModel(el, sum);
  const scale = SCALES[sum.kind];
  const groups = sum.part ? partGroups(el, sum, scale) : totalGroups(el, sum, scale);
  // All on one line if that is not too wide; otherwise each group gets its own line.
  const across = groups.flat().reduce((total, piece) => total + piece.units, 0);
  const lines = (across <= scale.line ? [groups.flat()] : groups).map((pieces) => lineOf(el, pieces));
  const units = Math.max(...lines.map((line) => line.units));
  const rows = lines.reduce((total, line) => total + line.rows, 0);
  const style = `--units:${units}; --rows:${rows}; --lines:${lines.length}; --sign:${scale.sign}; --ask:${scale.ask}; --cap:${scale.cap}px`;
  return el("div", { class: `sum-model kind-${sum.kind}`, style }, lines.map((line) => line.node));
}
