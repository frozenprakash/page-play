// Turns an "item" from the page data into something to show.
// The kinds of item are listed in docs/ACTIVITY-GUIDE.md.

import { el } from "../../core/dom.js";
import { pictureEl } from "../../core/pictures.js";
import { handsEl } from "./hands.js";
import { dotsEl } from "./dots.js";

const COLOURS = {
  red: "#e63946", orange: "#f77f00", yellow: "#ffd23f", green: "#2a9d8f", blue: "#3a86ff",
  purple: "#8338ec", pink: "#ff70a6", brown: "#8d5524", black: "#22223b", white: "#ffffff",
};

// A group of the same picture. The column count keeps it roughly square.
function groupEl(name, count, layout = "grid") {
  const columns = layout === "row" ? Math.min(count, 5) : Math.min(5, Math.ceil(Math.sqrt(count)));
  const group = el("span", { class: `group layout-${layout}`, style: `--columns:${columns}` });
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

// A thing shown in a position relative to a place: "cat on chair".
function sceneEl({ thing, where = "on", place }) {
  return el(
    "span",
    { class: `scene where-${where}`, role: "img", "aria-label": `${thing} ${where} ${place}` },
    pictureEl(place, "scene-place"),
    pictureEl(thing, "scene-thing")
  );
}

export function renderItem(spec = {}) {
  const box = el("span", { class: "item" });
  if (spec.scene) box.append(sceneEl(spec.scene));
  else if (spec.picture && spec.count != null) box.append(groupEl(spec.picture, spec.count, spec.layout));
  else if (spec.picture) box.append(pictureEl(spec.picture));
  else if (spec.number != null) box.append(el("span", { class: "item-number", text: String(spec.number) }));
  else if (spec.text != null) box.append(el("span", { class: "item-text", text: spec.text }));
  else if (spec.fingers != null) box.append(handsEl(spec.fingers));
  else if (spec.dots != null) box.append(dotsEl(spec.dots));
  else if (spec.colour) {
    box.append(el("span", { class: "item-colour", style: `background:${COLOURS[spec.colour] || spec.colour}` }));
  }
  if (spec.label) box.append(el("span", { class: "item-label", text: spec.label }));
  return box;
}

// What to say aloud when an item is tapped, if anything.
export function itemSpeech(spec = {}) {
  if (spec.label) return spec.label;
  if (spec.text != null) return String(spec.text);
  if (spec.number != null) return String(spec.number);
  return "";
}
