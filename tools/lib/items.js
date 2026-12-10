// Checks an "item" (see docs/ACTIVITY-GUIDE.md). The rules for whole rounds
// are in round-rules.js.

const KINDS = [
  "picture", "number", "text", "fingers", "dots", "colour", "scene",
  "tenframe", "beads", "bundles", "coin", "note", "shape", "groups", "measure",
];
const EXTRAS = ["count", "layout", "label", "scale", "stretch", "of", "tint"];
export const COLOURS = ["red", "orange", "yellow", "green", "blue", "purple", "pink", "brown", "black", "white"];
const WHERE = ["on", "under", "inside", "outside", "above", "below", "beside"];
const LAYOUTS = ["row", "grid", "scatter", "stack"];
const SHAPES = ["circle", "square", "triangle", "star", "hexagon", "diamond", "arrow", "heart"];
const COINS = [1, 2, 5, 10];
const NOTES = [10, 20, 50, 100];

const whole = (value, low, high) => Number.isInteger(value) && value >= low && value <= high;
// A number, or two parts shown in two colours: 7 or [4, 3].
const wholeOrParts = (value, high) =>
  whole(value, 0, high) ||
  (Array.isArray(value) && value.length === 2 && value.every((n) => whole(n, 0, 20)) && value[0] + value[1] <= 20);

export function makeItemChecker(pictureNames) {
  const hasPicture = (name) => pictureNames.has(name);

  return function checkItem(item, path) {
    if (item === null || typeof item !== "object" || Array.isArray(item)) return [`${path}: an item must be an object`];
    const problems = [];
    const say = (text) => problems.push(`${path}: ${text}`);
    const kinds = KINDS.filter((kind) => kind in item);
    if (kinds.length !== 1) say(`an item needs exactly one of ${KINDS.join(", ")}`);
    for (const key of Object.keys(item)) {
      if (![...KINDS, ...EXTRAS].includes(key)) say(`"${key}" is not a known item field`);
    }
    if ("picture" in item && !hasPicture(item.picture)) say(`no picture called "${item.picture}"`);
    if ("count" in item) {
      if (!("picture" in item || "coin" in item || "note" in item)) say("count goes with picture, coin or note");
      if (!whole(item.count, 1, 20)) say("count should be 1 to 20");
    }
    if ("layout" in item && !LAYOUTS.includes(item.layout)) say(`layout "${item.layout}" is unknown`);
    for (const key of ["scale", "stretch"]) {
      if (!(key in item)) continue;
      if (!("picture" in item) || "count" in item) say(`${key} goes with a single picture`);
      if (!(typeof item[key] === "number" && item[key] >= 0.4 && item[key] <= 2.5)) say(`${key} should be 0.4 to 2.5`);
    }
    for (const key of ["fingers", "dots"]) {
      if (key in item && !whole(item[key], 0, 10)) say(`${key} should be 0 to 10`);
    }
    if ("colour" in item && !COLOURS.includes(item.colour)) say(`colour "${item.colour}" is unknown`);
    if ("scene" in item) {
      const { thing, where, place } = item.scene || {};
      if (!hasPicture(thing)) say(`no picture called "${thing}" (scene thing)`);
      if (!hasPicture(place)) say(`no picture called "${place}" (scene place)`);
      if (!WHERE.includes(where)) say(`where "${where}" is unknown`);
    }
    if ("tenframe" in item && !wholeOrParts(item.tenframe, 100)) say("tenframe should be 0 to 100, or two parts such as [6, 4]");
    if ("beads" in item && !wholeOrParts(item.beads, 100)) say("beads should be 0 to 100, or two parts such as [6, 3]");
    if ("of" in item) {
      const shown = item.beads ?? item.tenframe;
      if (!(whole(shown, 0, 20) && whole(item.of, 1, 20) && item.of >= shown)) say('"of" goes with beads or tenframe up to 20 and must not be less');
    }
    if ("bundles" in item && !whole(item.bundles, 0, 100)) say("bundles should be 0 to 100");
    if ("coin" in item && !COINS.includes(item.coin)) say(`coin should be one of ${COINS.join(", ")}`);
    if ("note" in item && !NOTES.includes(item.note)) say(`note should be one of ${NOTES.join(", ")}`);
    if ("shape" in item && !SHAPES.includes(item.shape)) say(`shape "${item.shape}" is unknown`);
    if ("tint" in item && !("shape" in item && COLOURS.includes(item.tint))) say("tint goes with shape and must be a colour name");
    if ("groups" in item) {
      const { of, each, times, holder, ...rest } = item.groups || {};
      if (!hasPicture(of)) say(`no picture called "${of}" (groups of)`);
      if (!whole(each, 1, 10) || !whole(times, 1, 10)) say("groups: each and times should be 1 to 10");
      if (holder !== undefined && !hasPicture(holder)) say(`no picture called "${holder}" (groups holder)`);
      if (Object.keys(rest).length) say(`groups: unknown field "${Object.keys(rest)[0]}"`);
    }
    if ("measure" in item) {
      const { thing, unit, units, ...rest } = item.measure || {};
      if (!hasPicture(thing)) say(`no picture called "${thing}" (measure thing)`);
      if (!hasPicture(unit)) say(`no picture called "${unit}" (measure unit)`);
      if (!whole(units, 1, 12)) say("measure: units should be 1 to 12");
      if (Object.keys(rest).length) say(`measure: unknown field "${Object.keys(rest)[0]}"`);
    }
    return problems;
  };
}
