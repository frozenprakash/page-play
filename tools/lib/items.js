// Checks an "item" (see docs/ACTIVITY-GUIDE.md) and a few rules that a schema cannot express.

const KINDS = ["picture", "number", "text", "fingers", "dots", "colour", "scene"];
const COLOURS = ["red", "orange", "yellow", "green", "blue", "purple", "pink", "brown", "black", "white"];
const WHERE = ["on", "under", "inside", "outside", "above", "below", "beside"];
const LAYOUTS = ["row", "grid", "scatter"];

export function makeItemChecker(pictureNames) {
  const hasPicture = (name) => pictureNames.has(name);

  return function checkItem(item, path) {
    if (item === null || typeof item !== "object" || Array.isArray(item)) return [`${path}: an item must be an object`];
    const problems = [];
    const kinds = KINDS.filter((kind) => kind in item);
    if (kinds.length !== 1) problems.push(`${path}: an item needs exactly one of ${KINDS.join(", ")}`);
    for (const key of Object.keys(item)) {
      if (![...KINDS, "count", "layout", "label"].includes(key)) problems.push(`${path}: "${key}" is not a known item field`);
    }
    if ("picture" in item && !hasPicture(item.picture)) problems.push(`${path}: no picture called "${item.picture}"`);
    if ("count" in item && !(Number.isInteger(item.count) && item.count >= 1 && item.count <= 20)) {
      problems.push(`${path}: count should be 1 to 20`);
    }
    if ("layout" in item && !LAYOUTS.includes(item.layout)) problems.push(`${path}: layout "${item.layout}" is unknown`);
    for (const key of ["fingers", "dots"]) {
      if (key in item && !(Number.isInteger(item[key]) && item[key] >= 0 && item[key] <= 10)) {
        problems.push(`${path}: ${key} should be 0 to 10`);
      }
    }
    if ("colour" in item && !COLOURS.includes(item.colour)) problems.push(`${path}: colour "${item.colour}" is unknown`);
    if ("scene" in item) {
      const { thing, where, place } = item.scene || {};
      if (!hasPicture(thing)) problems.push(`${path}: no picture called "${thing}" (scene thing)`);
      if (!hasPicture(place)) problems.push(`${path}: no picture called "${place}" (scene place)`);
      if (!WHERE.includes(where)) problems.push(`${path}: where "${where}" is unknown`);
    }
    return problems;
  };
}

// Rules about a round that go beyond its shape.
export const ROUND_RULES = {
  choose(round) {
    const answers = [].concat(round.answer);
    return answers.every((a) => a < (round.options?.length || 0)) ? [] : ["answer points past the last option"];
  },
  count(round) {
    return round.choices?.includes(round.answer) ? [] : ["answer is not among the choices"];
  },
  "tap-all"(round) {
    const problems = [];
    if (("answer" in round) === ("count" in round)) problems.push("needs exactly one of answer or count");
    if (round.answer?.some((a) => a >= round.items.length)) problems.push("answer points past the last item");
    if (round.count > round.items?.length) problems.push("count is more than the number of items");
    return problems;
  },
  missing(round) {
    const gaps = (round.sequence || []).filter((n) => n === null).length;
    return gaps >= 1 ? [] : ["sequence has no gap"];
  },
  sort(round) {
    return round.items?.every(({ bin }) => bin < round.bins.length) ? [] : ["an item points past the last bin"];
  },
  order(round) {
    return new Set(round.cards).size === round.cards?.length ? [] : ["cards must all be different"];
  },
};
