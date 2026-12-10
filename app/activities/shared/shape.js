// Draws one plain shape in one colour, on a 100 x 100 square.

import { drawingEl } from "./drawing.js";
import { COLOURS } from "./colours.js";

// Points round a circle, for the star and the hexagon. Angles are in degrees, 0 at the top.
function ring(angles, radius) {
  return angles
    .map((angle, i) => {
      const r = Array.isArray(radius) ? radius[i % radius.length] : radius;
      const turn = (angle * Math.PI) / 180;
      return `${(50 + r * Math.sin(turn)).toFixed(1)},${(50 - r * Math.cos(turn)).toFixed(1)}`;
    })
    .join(" ");
}
const steps = (count) => Array.from({ length: count }, (_, i) => (360 / count) * i);

const SHAPES = {
  circle: `<circle cx="50" cy="50" r="42"/>`,
  square: `<rect x="10" y="10" width="80" height="80" rx="3"/>`,
  // Twice as long as tall, so it never passes for a square.
  rectangle: `<rect x="6" y="28" width="88" height="44" rx="3"/>`,
  oval: `<ellipse cx="50" cy="50" rx="44" ry="29"/>`,
  triangle: `<polygon points="50,10 93,86 7,86"/>`,
  star: `<polygon points="${ring(steps(10), [45, 19])}" transform="translate(0 3)"/>`,
  hexagon: `<polygon points="${ring(steps(6).map((a) => a + 30), 45)}"/>`,
  diamond: `<polygon points="50,5 84,50 50,95 16,50"/>`,
  arrow: `<polygon points="6,36 52,36 52,14 95,50 52,86 52,64 6,64"/>`,
  heart: `<path d="M50 88 C18 64 6 46 6 31 C6 17 17 8 29 8 C38 8 46 13 50 21 C54 13 62 8 71 8 C83 8 94 17 94 31 C94 46 82 64 50 88 Z"/>`,
};

// Outlines that still show on both the light and the dark page.
const OUTLINES = { white: "#9aa5b1", black: "#8a8fa3" };

// `turn` (90, 180 or 270) turns the shape clockwise about the middle; anything else leaves it as drawn.
export function shapeEl(name, tint = "blue", turn) {
  const fill = COLOURS[tint] || COLOURS.blue;
  const outline = OUTLINES[tint] || "rgb(0 0 0 / 0.25)";
  const turned = [90, 180, 270].includes(Number(turn)) ? ` transform="rotate(${Number(turn)} 50 50)"` : "";
  const body = `<g fill="${fill}" stroke="${outline}" stroke-width="3" stroke-linejoin="round"${turned}>${SHAPES[name] || SHAPES.circle}</g>`;
  return drawingEl("shape", { width: 100, height: 100, maxWidth: 92, label: `${tint} ${name}` }, body);
}
