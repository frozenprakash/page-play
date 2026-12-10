// Rules about a round that go beyond its shape (its schema.json).
// Each returns a list of problems, empty when the round is fine.

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Can `amount` be made by adding piece values, each used any number of times?
function canMake(amount, values) {
  const reach = new Set([0]);
  for (let total = 1; total <= amount; total += 1) {
    if (values.some((value) => reach.has(total - value))) reach.add(total);
  }
  return reach.has(amount);
}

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
    const result = round.op === "-" ? round.a - round.b : round.a + round.b;
    if (result < 0 || result > 20) problems.push("the result must be 0 to 20");
    const answer = round.find === "part" ? round.b : result;
    if (!round.choices.includes(answer)) problems.push(`the answer ${answer} is not among the choices`);
    if ((round.with === "fingers" || round.with === "dots") && (round.a > 10 || round.b > 10)) {
      problems.push("fingers and dots show 10 at most");
    }
    return problems;
  },
  hop(round) {
    const upTo = round.upTo || 10;
    const land = round.direction === "back" ? round.from - round.hops : round.from + round.hops;
    const problems = [];
    if (round.from > upTo) problems.push("from is past the end of the strip");
    if (land < 1 || land > upTo) problems.push(`the hops land on ${land}, which is off the strip`);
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
