// Turns an "item" from the page data into something to show.
// The kinds of item are listed in docs/ACTIVITY-GUIDE.md. Each kind that needs
// drawing has its own file beside this one; this file only picks the right one.

import { el } from "../../core/dom.js";
import { pictureEl } from "../../core/pictures.js";
import { COLOURS } from "./colours.js";
import { pictureItemEl } from "./picture.js";
import { handsEl } from "./hands.js";
import { dotsEl } from "./dots.js";
import { tenframeEl } from "./tenframe.js";
import { beadsEl } from "./beads.js";
import { bundlesEl } from "./bundles.js";
import { coinEl, noteEl } from "./money.js";
import { shapeEl } from "./shape.js";
import { groupsEl } from "./groups.js";
import { measureEl } from "./measure.js";

// A thing shown in a position relative to a place: "cat on chair".
function sceneEl({ thing, where = "on", place }) {
  return el(
    "span",
    { class: `scene where-${where}`, role: "img", "aria-label": `${thing} ${where} ${place}` },
    pictureEl(place, "scene-place"),
    pictureEl(thing, "scene-thing")
  );
}

// The drawing for an item, or nothing if the item has no known kind.
function drawItem(spec) {
  if (spec.scene) return sceneEl(spec.scene);
  if (spec.groups) return groupsEl(spec.groups);
  if (spec.measure) return measureEl(spec.measure);
  if (spec.picture) return pictureItemEl(spec);
  if (spec.number != null) return el("span", { class: "item-number", text: String(spec.number) });
  if (spec.text != null) return el("span", { class: "item-text", text: spec.text });
  if (spec.fingers != null) return handsEl(spec.fingers);
  if (spec.dots != null) return dotsEl(spec.dots);
  if (spec.tenframe != null) return tenframeEl(spec.tenframe, spec.of);
  if (spec.beads != null) return beadsEl(spec.beads, spec.of);
  if (spec.bundles != null) return bundlesEl(spec.bundles);
  if (spec.coin != null) return coinEl(spec.coin, spec.count);
  if (spec.note != null) return noteEl(spec.note, spec.count);
  if (spec.shape) return shapeEl(spec.shape, spec.tint);
  if (spec.colour) {
    return el("span", { class: "item-colour", style: `background:${COLOURS[spec.colour] || spec.colour}` });
  }
  return null;
}

export function renderItem(spec = {}) {
  const box = el("span", { class: "item" });
  const drawing = drawItem(spec);
  if (drawing) box.append(drawing);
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
