// Draws a solid shape with depth, on a 100 x 100 square: cube, cuboid, cylinder, cone, sphere.
// `mark` picks out the parts a child counts. Parts at the back are drawn dashed,
// so every one can be counted: a cube or cuboid has 8 corners, 12 edges, 6 flat faces;
// a cone 1 corner, 1 round edge, 1 flat face; a cylinder 2 round edges, 2 flat faces.

import { drawingEl } from "./drawing.js";
import { COLOURS } from "./colours.js";

const OUTLINE = "#33415c";
const DASH = "5 4";
// Six clearly different colours, one for each flat face: light ones for the faces in front,
// dark ones for the dashed outlines of the hidden faces, so those show over the front ones.
const FACE_COLOURS = ["#ff8fa3", "#ffe066", "#74c0fc", "#2b9348", "#7b2cbf", "#8d5524"];

const pt = ([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`;
const pts = (list) => list.map(pt).join(" ");

// A colour moved part of the way towards white (amount > 0) or black (amount < 0).
function shade(hex, amount) {
  const target = amount > 0 ? 255 : 0;
  const parts = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `rgb(${parts.map((c) => Math.round(c + (target - c) * Math.abs(amount))).join(" ")})`;
}

// The colours of one drawing. With marks the body goes pale, so the marks stand out.
function looks(tint, mark) {
  const base = COLOURS[tint] || COLOURS.blue;
  const bright = ["red", "pink", "purple"].includes(tint) ? "#ffd23f" : "#ff006e";
  // White cannot get lighter, so its faces are told apart by two greys.
  if (tint === "white") return { fill: base, light: "#eef1f5", dark: "#c9d0da", bright };
  return {
    fill: mark ? shade(base, 0.55) : base,
    light: shade(base, mark ? 0.75 : 0.4),
    dark: mark ? shade(base, 0.35) : shade(base, -0.25),
    bright,
  };
}

const polygon = (list, fill) =>
  `<polygon points="${pts(list)}" fill="${fill}" stroke="${OUTLINE}" stroke-width="3" stroke-linejoin="round"/>`;

// A thick bright line with a dark edge, so it reads on any colour. Dashed when hidden.
function markLine(d, bright, hidden) {
  const style = hidden ? `stroke-linecap="butt" stroke-dasharray="${DASH}"` : `stroke-linecap="round"`;
  return (
    `<path d="${d}" fill="none" stroke="${OUTLINE}" stroke-width="7.5" ${style}/>` +
    `<path d="${d}" fill="none" stroke="${bright}" stroke-width="4.5" ${style}/>`
  );
}
const thinHidden = (d) => `<path d="${d}" fill="none" stroke="${OUTLINE}" stroke-width="2" stroke-dasharray="${DASH}"/>`;
const dot = ([x, y], bright) =>
  `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.5" fill="${bright}" stroke="${OUTLINE}" stroke-width="2"/>`;
const segment = ([p, q]) => `M${pt(p)} L${pt(q)}`;

// A hidden flat face: a dashed outline in its own colour, a little inside the face,
// drawn over the faces in front.
function hiddenFace(list, colour) {
  const cx = list.reduce((s, p) => s + p[0], 0) / list.length;
  const cy = list.reduce((s, p) => s + p[1], 0) / list.length;
  const inset = list.map(([x, y]) => [x + (cx - x) * 0.12, y + (cy - y) * 0.12]);
  return `<polygon points="${pts(inset)}" fill="none" stroke="${colour}" stroke-width="3" stroke-dasharray="${DASH}" stroke-linejoin="round"/>`;
}
const hiddenRound = (cx, cy, rx, ry, colour) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx - 4}" ry="${ry - 2}" fill="${colour}" fill-opacity="0.22" ` +
  `stroke="${colour}" stroke-width="3" stroke-dasharray="${DASH}"/>`;

// A cube or cuboid: w wide, h high, seen from above and to the right (depth d).
function box(w, h, d, look, mark) {
  const x = (100 - w - d) / 2;
  const y = (100 - h - d) / 2 + d;
  // Front corners A B C D (bottom left, bottom right, top right, top left); back corners a b c e.
  const A = [x, y + h], B = [x + w, y + h], C = [x + w, y], D = [x, y];
  const [a, b, c, e] = [A, B, C, D].map(([px, py]) => [px + d, py - d]);
  // Only the back bottom left corner a is hidden, with the three edges that meet there.
  const hiddenEdges = [[a, A], [a, b], [a, e]];
  const fills = mark === "faces" ? FACE_COLOURS : [look.fill, look.light, look.dark];
  let out = polygon([A, B, C, D], fills[0]) + polygon([D, C, c, e], fills[1]) + polygon([B, C, c, b], fills[2]);
  if (mark === "faces") {
    out += hiddenFace([a, b, c, e], FACE_COLOURS[3]) + hiddenFace([A, B, b, a], FACE_COLOURS[4]) + hiddenFace([A, D, e, a], FACE_COLOURS[5]);
  } else if (mark === "edges") {
    const seen = [[A, B], [B, C], [C, D], [D, A], [D, e], [C, c], [B, b], [e, c], [c, b]];
    out += hiddenEdges.map((s) => markLine(segment(s), look.bright, true)).join("");
    out += seen.map((s) => markLine(segment(s), look.bright, false)).join("");
  } else if (mark === "corners") {
    out += hiddenEdges.map((s) => thinHidden(segment(s))).join("");
    out += [A, B, C, D, a, b, c, e].map((p) => dot(p, look.bright)).join("");
  }
  return out;
}

// For the round solids: the y of the front (lower) side of an ellipse at a given x,
// and the front and back halves of an ellipse as path data.
const lowY = (cx, cy, rx, ry, x) => cy + ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2));
const frontArc = (cx, cy, rx, ry) => `M${cx - rx},${cy} A${rx} ${ry} 0 0 0 ${cx + rx},${cy}`;
const backArc = (cx, cy, rx, ry) => `M${cx - rx},${cy} A${rx} ${ry} 0 0 1 ${cx + rx},${cy}`;

function cylinder(look, mark) {
  const cx = 50, rx = 31, ry = 10, top = 20, bottom = 80;
  const side = `M${cx - rx},${top} L${cx - rx},${bottom} A${rx} ${ry} 0 0 0 ${cx + rx},${bottom} L${cx + rx},${top}`;
  // A shadow down the right of the side, from x1 to the right edge.
  const x1 = cx + rx * 0.4;
  const shadow =
    `M${x1},${lowY(cx, top, rx, ry, x1)} L${x1},${lowY(cx, bottom, rx, ry, x1)} A${rx} ${ry} 0 0 0 ${cx + rx},${bottom} ` +
    `L${cx + rx},${top} A${rx} ${ry} 0 0 1 ${x1},${lowY(cx, top, rx, ry, x1)} Z`;
  let out =
    `<path d="${side} Z" fill="${look.fill}"/><path d="${shadow}" fill="${look.dark}"/>` +
    `<path d="${side}" fill="none" stroke="${OUTLINE}" stroke-width="3" stroke-linejoin="round"/>` +
    `<ellipse cx="${cx}" cy="${top}" rx="${rx}" ry="${ry}" fill="${mark === "faces" ? FACE_COLOURS[0] : look.light}" ` +
    `stroke="${OUTLINE}" stroke-width="3"/>`;
  if (mark === "faces") {
    out += hiddenRound(cx, bottom, rx, ry, FACE_COLOURS[3]);
  } else if (mark === "edges") {
    out += markLine(backArc(cx, bottom, rx, ry), look.bright, true) + markLine(frontArc(cx, bottom, rx, ry), look.bright, false);
    out += markLine(`${backArc(cx, top, rx, ry)} ${frontArc(cx, top, rx, ry)}`, look.bright, false);
  } else if (mark === "corners") {
    out += thinHidden(backArc(cx, bottom, rx, ry));
  }
  return out;
}

function cone(look, mark) {
  const cx = 50, rx = 32, ry = 10, base = 80, apex = [50, 12];
  const x1 = cx + rx * 0.35;
  const side = `M${pt(apex)} L${cx - rx},${base} A${rx} ${ry} 0 0 0 ${cx + rx},${base} Z`;
  const shadow = `M${pt(apex)} L${x1},${lowY(cx, base, rx, ry, x1)} A${rx} ${ry} 0 0 0 ${cx + rx},${base} Z`;
  let out =
    `<path d="${side}" fill="${look.fill}"/><path d="${shadow}" fill="${look.dark}"/>` +
    `<path d="${side}" fill="none" stroke="${OUTLINE}" stroke-width="3" stroke-linejoin="round"/>`;
  if (mark === "faces") {
    out += hiddenRound(cx, base, rx, ry, FACE_COLOURS[3]);
  } else if (mark === "edges") {
    out += markLine(backArc(cx, base, rx, ry), look.bright, true) + markLine(frontArc(cx, base, rx, ry), look.bright, false);
  } else if (mark === "corners") {
    out += thinHidden(backArc(cx, base, rx, ry)) + dot(apex, look.bright);
  }
  return out;
}

// A ball: a darker colour below, the main colour on top, and a shine. It has no corners,
// edges or flat faces, so marks add nothing.
function sphere(look) {
  return (
    `<circle cx="50" cy="50" r="40" fill="${look.dark}"/>` +
    `<circle cx="45" cy="45" r="34" fill="${look.fill}"/>` +
    `<ellipse cx="36" cy="33" rx="10" ry="6.5" fill="#fff" opacity="0.6" transform="rotate(-35 36 33)"/>` +
    `<circle cx="50" cy="50" r="40" fill="none" stroke="${OUTLINE}" stroke-width="3"/>`
  );
}

const SOLIDS = {
  cube: (look, mark) => box(54, 54, 26, look, mark),
  cuboid: (look, mark) => box(64, 38, 20, look, mark),
  cylinder,
  cone,
  sphere,
};

export function solidEl(name, mark, tint = "blue") {
  const kind = SOLIDS[name] ? name : "cube";
  const colour = COLOURS[tint] ? tint : "blue";
  const marked = ["corners", "edges", "faces"].includes(mark) ? mark : "";
  const body = SOLIDS[kind](looks(colour, marked), marked);
  const label = `${colour} ${kind}` + (marked ? `, ${marked} marked` : "");
  return drawingEl("solid", { width: 100, height: 100, maxWidth: 92, label }, body);
}
