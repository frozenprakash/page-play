// Rules about a round that go beyond its shape (its schema.json).
// Each returns a list of problems, empty when the round is fine.

import { makeMoreRules } from "./round-rules-more.js";

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Can `amount` be made by adding piece values, each used any number of times?
function canMake(amount, values) {
  const reach = new Set([0]);
  for (let total = 1; total <= amount; total += 1) {
    if (values.some((value) => reach.has(total - value))) reach.add(total);
  }
  return reach.has(amount);
}

const BASIC_RULES = {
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
    const problems = [];
    if (new Set(round.cards).size !== round.cards?.length) problems.push("cards must all be different");
    if (round.cards?.length > 9 && round.layout !== "scatter") problems.push('more than 9 cards needs "layout": "scatter"');
    return problems;
  },
  make(round) {
    const problems = [];
    const start = round.start || 0;
    const values = round.pieces.map((piece) => piece.value);
    if (round.target <= start) problems.push("target must be more than start");
    else if (!canMake(round.target - start, values)) problems.push("the pieces cannot make the target");
    if (round.tray === "tenframe" && (values.some((v) => v !== 1) || round.target > 20)) {
      problems.push('the "tenframe" tray needs pieces worth 1 and a target of 20 or less');
    }
    return problems;
  },
  sum(round) {
    const problems = [];
    const { a, b, op } = round;
    const shown = typeof round.with === "object" ? "picture" : round.with || "numbers";
    const result = op === "x" ? a * b : op === "-" ? a - b : a + b;
    if (result < 0 || result > 100) problems.push("the result must be 0 to 100");
    const answer = round.find === "part" ? b : result;
    if (!round.choices.includes(answer)) problems.push(`the answer ${answer} is not among the choices`);
    if (op === "x") {
      if (a < 1 || a > 10 || b < 1 || b > 10) problems.push("for x, a (the groups) and b (in each group) are 1 to 10");
      if (!["numbers", "picture"].includes(shown)) problems.push('x is shown with a picture or "numbers"');
      if (round.find === "part") problems.push('x has no "part" form');
      if (round.as === "add" && a > 6) problems.push('"as": "add" writes b out a times, so a is 6 at most');
      return problems;
    }
    if (round.as) problems.push('"as" goes with x');
    if (round.with?.holder || round.with?.layout) problems.push("holder and layout go with x");
    if ((shown === "fingers" || shown === "dots") && (a > 10 || b > 10)) problems.push("fingers and dots show 10 at most");
    if (["picture", "beads", "tenframe"].includes(shown) && Math.max(a, b, result) > 20) {
      problems.push(`${shown} shows 20 at most; use "bundles" or "numbers" for bigger sums`);
    }
    return problems;
  },
  pattern(round) {
    const problems = [];
    const gaps = round.row.filter((entry) => entry === null).length;
    if (gaps < 1 || gaps > 3) problems.push("row needs 1 to 3 gaps (null)");
    if (gaps !== round.fill.length) problems.push("fill needs one item for each gap");
    for (const item of round.fill) {
      if (!round.tray.some((offered) => same(offered, item))) problems.push("every fill item must also be in the tray, written the same way");
    }
    return problems;
  },
  arrange() {
    return [];
  },
};

// Every engine's rules. `pictures` is the set of picture names, for rounds that name pictures outside items.
export function makeRoundRules(pictures) {
  const { sumPictures, ...more } = makeMoreRules(pictures);
  return { ...BASIC_RULES, ...more, sum: (round) => [...BASIC_RULES.sum(round), ...sumPictures(round)] };
}
