// A picture item: one picture (plain, or made bigger, smaller or longer),
// or a group of the same picture in a grid, a row, a scatter or a stack.

import { el } from "../../core/dom.js";
import { pictureEl, pictureUrl } from "../../core/pictures.js";
import { drawingEl, esc } from "./drawing.js";

const STACK_OVERLAP = 0.12; // how far each picture in a stack sinks into the one below

const within = (value, low, high) => Math.max(low, Math.min(high, Number(value) || 1));

// A group of the same picture. The column count keeps a grid roughly square.
function groupEl(name, count, layout = "grid") {
  const columns =
    layout === "stack" ? 1 : layout === "row" ? Math.min(count, 5) : Math.min(5, Math.ceil(Math.sqrt(count)));
  const group = el("span", { class: `group layout-${layout}`, style: `--columns:${columns}` });
  if (layout === "stack") {
    // Stacks of up to ten share one picture size, so a taller stack means more.
    // Bigger stacks shrink their pictures to stay the same height as a stack of ten.
    const rows = 1 + (Math.max(count, 10) - 1) * (1 - STACK_OVERLAP);
    group.style.setProperty("--stack-rows", rows.toFixed(2));
  }
  for (let i = 0; i < count; i += 1) {
    const picture = pictureEl(name);
    if (layout === "scatter") {
      // A fixed wobble per position, so the group looks scattered but never jumps about.
      const shift = ((i * 37) % 21) - 10;
      const lift = ((i * 53) % 17) - 8;
      picture.style.transform = `translate(${shift}%, ${lift}%) rotate(${shift}deg)`;
    }
    group.append(picture);
  }
  return group;
}

// A quarter, half or three-quarter turn clockwise, or 0 for anything else.
const turnOf = (turn) => ([90, 180, 270].includes(Number(turn)) ? Number(turn) : 0);

// One picture drawn bigger, smaller or longer: `scale` changes its size, `stretch` only its width.
// The CSS turns --scale and --stretch into a width (see .sized in activity.css); the height
// follows the drawing's shape. A turn is done inside the drawing, so a long picture turned
// on its side really takes up a tall space instead of spilling over its neighbours.
function sizedEl(name, scale, stretch, turn) {
  const wide = within(stretch, 0.4, 2.5);
  const [w, h] = [100 * wide, 100];
  const sideways = turn === 90 || turn === 270;
  const place = { 0: "", 90: `translate(${h} 0) rotate(90)`, 180: `translate(${w} ${h}) rotate(180)`, 270: `translate(0 ${w}) rotate(270)` }[turn];
  const body = `<image href="${esc(pictureUrl(name))}" width="100" height="100" transform="${place} scale(${wide} 1)"/>`;
  const size = sideways ? { width: h, height: w } : { width: w, height: h };
  const holder = drawingEl("sized", { ...size, maxWidth: 92, label: name.replaceAll("-", " ") }, body);
  holder.style.setProperty("--scale", within(scale, 0.4, 2.5));
  // On its side the stretch makes the picture taller, not wider, so the width must not grow with it.
  holder.style.setProperty("--stretch", sideways ? 1 : wide);
  return holder;
}

export function pictureItemEl(spec) {
  if (spec.count != null) return groupEl(spec.picture, spec.count, spec.layout);
  const turn = turnOf(spec.turn);
  if (spec.scale != null || spec.stretch != null) return sizedEl(spec.picture, spec.scale, spec.stretch, turn);
  const picture = pictureEl(spec.picture);
  // A plain picture is square, so turning it in place takes no more room.
  if (turn) picture.style.rotate = `${turn}deg`;
  return picture;
}
