// Checks an "item" (see docs/ACTIVITY-GUIDE.md). The rules for whole rounds
// are in round-rules.js.

const KINDS = [
  "picture", "number", "text", "fingers", "dots", "colour", "scene",
  "tenframe", "beads", "bundles", "coin", "note", "shape", "groups", "measure",
  "paise", "solid", "line", "clock", "calendar", "balance", "graph", "array", "numberline", "route", "compass",
];
const EXTRAS = ["count", "layout", "label", "scale", "stretch", "of", "tint", "turn", "mark"];
export const COLOURS = ["red", "orange", "yellow", "green", "blue", "purple", "pink", "brown", "black", "white"];
const WHERE = ["on", "under", "inside", "outside", "above", "below", "beside"];
const LAYOUTS = ["row", "grid", "scatter", "stack"];
const SHAPES = ["circle", "square", "triangle", "star", "hexagon", "diamond", "arrow", "heart", "rectangle", "oval"];
const COINS = [1, 2, 5, 10, 20];
const NOTES = [10, 20, 50, 100, 200, 500];
const PAISE = [10, 20, 25, 50];
const SOLIDS = ["cube", "cuboid", "cylinder", "cone", "sphere"];
const SOLID_MARKS = ["faces", "edges", "corners"];
const LINES = ["standing", "sleeping", "slanting", "curved"];
export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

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
      if (!("picture" in item || "coin" in item || "note" in item || "paise" in item)) say("count goes with picture, coin, note or paise");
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
    const tinted = "shape" in item || "solid" in item || "line" in item;
    if ("tint" in item && !(tinted && COLOURS.includes(item.tint))) say("tint goes with shape, solid or line and must be a colour name");
    if ("turn" in item) {
      if (!("shape" in item || ("picture" in item && !("count" in item)))) say("turn goes with a shape or a single picture");
      if (![90, 180, 270].includes(item.turn)) say("turn should be 90, 180 or 270");
    }
    if ("mark" in item) {
      if ("solid" in item) {
        if (!SOLID_MARKS.includes(item.mark)) say(`mark on a solid should be one of ${SOLID_MARKS.join(", ")}`);
      } else if (!(whole(item.beads, 1, 100) && whole(item.mark, 1, item.beads))) {
        say("mark goes with a solid, or with beads as the number of the bead to flag");
      }
    }
    problems.push(...checkMore(item, path, hasPicture));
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

// The item kinds added for Grade 2. Each rule returns nothing when the item is fine.
function checkMore(item, path, hasPicture) {
  const problems = [];
  const say = (text) => problems.push(`${path}: ${text}`);
  const only = (name, value, allowed) => {
    const extra = Object.keys(value || {}).find((key) => !allowed.includes(key));
    if (extra) say(`${name}: unknown field "${extra}"`);
  };
  if ("paise" in item && !PAISE.includes(item.paise)) say(`paise should be one of ${PAISE.join(", ")}`);
  if ("solid" in item && !SOLIDS.includes(item.solid)) say(`solid "${item.solid}" is unknown`);
  if ("line" in item && !LINES.includes(item.line)) say(`line "${item.line}" is unknown`);
  if ("clock" in item && !whole(item.clock, 1, 12)) say("clock should be an hour, 1 to 12");
  if ("calendar" in item) problems.push(...checkMonth(item.calendar, `${path}: calendar`, ["mark"]));
  if ("balance" in item) {
    const { left, right, down } = item.balance || {};
    only("balance", item.balance, ["left", "right", "down"]);
    for (const [side, pan] of [["left", left], ["right", right]]) {
      if (!pan || !hasPicture(pan.picture)) say(`balance: no picture called "${pan?.picture}" (${side})`);
      if (pan && "count" in pan && !whole(pan.count, 1, 10)) say(`balance: ${side} count should be 1 to 10`);
      only(`balance ${side}`, pan, ["picture", "count"]);
    }
    if (!["left", "right", "level", "ask"].includes(down)) say('balance: down should be "left", "right", "level" or "ask"');
  }
  if ("graph" in item) {
    const columns = item.graph?.columns;
    only("graph", item.graph, ["columns"]);
    if (!Array.isArray(columns) || columns.length < 2 || columns.length > 5) say("graph: needs 2 to 5 columns");
    for (const column of Array.isArray(columns) ? columns : []) {
      if (!hasPicture(column.picture)) say(`graph: no picture called "${column.picture}"`);
      if (!whole(column.count, 0, 12)) say("graph: each count should be 0 to 12");
      only("graph column", column, ["picture", "count", "label"]);
    }
  }
  if ("array" in item) {
    const { of, rows, columns } = item.array || {};
    only("array", item.array, ["of", "rows", "columns"]);
    if (!hasPicture(of)) say(`no picture called "${of}" (array of)`);
    if (!whole(rows, 1, 10) || !whole(columns, 1, 10)) say("array: rows and columns should be 1 to 10");
  }
  if ("numberline" in item) {
    const { from, to, step = 1, mark = [] } = item.numberline || {};
    only("numberline", item.numberline, ["from", "to", "step", "mark"]);
    if (!whole(from, 0, 99) || !whole(to, 1, 100) || to <= from) say("numberline: from and to should be 0 to 100, with to after from");
    else if (!whole(step, 1, 50) || (to - from) % step !== 0 || (to - from) / step > 20) {
      say("numberline: step must divide the line into 20 parts at most");
    }
    if (!Array.isArray(mark) || mark.some((n) => !whole(n, from, to))) say("numberline: every mark must be a number on the line");
  }
  if ("route" in item) {
    const { cols, rows, path: steps, from, to, tint } = item.route || {};
    only("route", item.route, ["cols", "rows", "path", "from", "to", "tint"]);
    if (!whole(cols, 1, 8) || !whole(rows, 1, 8)) say("route: cols and rows should be 1 to 8");
    else if (typeof steps !== "string" || !/^[RLUD]{1,30}$/.test(steps)) say('route: path is a string of the letters R, L, U and D');
    else {
      let x = 0;
      let y = 0; // the path starts at the bottom-left corner
      for (const step of steps) {
        x += step === "R" ? 1 : step === "L" ? -1 : 0;
        y += step === "U" ? 1 : step === "D" ? -1 : 0;
        if (x < 0 || y < 0 || x > cols || y > rows) {
          say("route: the path leaves the grid");
          break;
        }
      }
    }
    for (const end of [from, to]) if (end !== undefined && !hasPicture(end)) say(`no picture called "${end}" (route)`);
    if (tint !== undefined && !COLOURS.includes(tint)) say(`route: tint "${tint}" is unknown`);
  }
  if ("compass" in item) {
    const places = item.compass || {};
    only("compass", places, ["centre", "north", "south", "east", "west"]);
    if (!hasPicture(places.centre)) say(`no picture called "${places.centre}" (compass centre)`);
    const around = ["north", "south", "east", "west"].filter((side) => side in places);
    if (around.length === 0) say("compass: needs a picture on at least one side");
    for (const side of around) if (!hasPicture(places[side])) say(`no picture called "${places[side]}" (compass ${side})`);
  }
  return problems;
}

// A month: its name, how many days it has and the weekday of the 1st.
export function checkMonth(month, where, extra = []) {
  const problems = [];
  const { days, first, mark = [] } = month || {};
  const unknown = Object.keys(month || {}).find((key) => !["month", "days", "first", ...extra].includes(key));
  if (unknown) problems.push(`${where}: unknown field "${unknown}"`);
  if (typeof month?.month !== "string" || !month.month) problems.push(`${where}: "month" (its name) is missing`);
  if (!whole(days, 28, 31)) problems.push(`${where}: days should be 28 to 31`);
  if (!WEEKDAYS.includes(first)) problems.push(`${where}: first should be one of ${WEEKDAYS.join(", ")}`);
  if (!Array.isArray(mark) || mark.some((day) => !whole(day, 1, days))) problems.push(`${where}: every mark must be a date in the month`);
  return problems;
}
