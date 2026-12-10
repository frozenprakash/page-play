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

// One picture drawn bigger, smaller or longer: `scale` changes its size, `stretch` only its width.
// The CSS turns --scale and --stretch into a size (see .sized in activity.css).
function sizedEl(name, scale, stretch) {
  const wide = within(stretch, 0.4, 2.5);
  const body = `<image href="${esc(pictureUrl(name))}" width="100" height="100" transform="scale(${wide} 1)"/>`;
  const holder = drawingEl("sized", { width: 100 * wide, height: 100, maxWidth: 92, label: name.replaceAll("-", " ") }, body);
  holder.style.setProperty("--scale", within(scale, 0.4, 2.5));
  holder.style.setProperty("--stretch", wide);
  return holder;
}

export function pictureItemEl(spec) {
  if (spec.count != null) return groupEl(spec.picture, spec.count, spec.layout);
  if (spec.scale != null || spec.stretch != null) return sizedEl(spec.picture, spec.scale, spec.stretch);
  return pictureEl(spec.picture);
}
