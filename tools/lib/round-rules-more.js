// Round rules for the engines added with Grade 2 (see round-rules.js).

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const ones = (n) => n % 10;

// The numbers on a hop strip: low, low + by, ... up to high.
export function stripTiles(round) {
  const by = round.by || 1;
  const [low, high] = round.strip || [1, round.upTo || 10];
  const tiles = [];
  for (let n = low; n <= high; n += by) tiles.push(n);
  return tiles;
}

export function makeMoreRules(pictures) {
  const has = (name) => pictures.has(name);
  return {
    hop(round) {
      const problems = [];
      const tiles = stripTiles(round);
      const land = round.from + (round.direction === "back" ? -1 : 1) * round.hops * (round.by || 1);
      if (tiles.length < 2 || tiles.length > 21) problems.push("the strip should have 2 to 21 numbers");
      if (!tiles.includes(round.from)) problems.push("from is not a number on the strip");
      if (!tiles.includes(land)) problems.push(`the hops land on ${land}, which is not on the strip`);
      if (round.hopper && !has(round.hopper)) problems.push(`no picture called "${round.hopper}"`);
      return problems;
    },
    columns(round) {
      const problems = [];
      const result = round.op === "-" ? round.a - round.b : round.a + round.b;
      if (result < 0 || result > 99) problems.push("the result must be 0 to 99");
      return problems;
    },
    share(round) {
      const problems = [];
      if (!has(round.of)) problems.push(`no picture called "${round.of}"`);
      if (round.holder && !has(round.holder)) problems.push(`no picture called "${round.holder}"`);
      if (("into" in round) === ("size" in round)) return [...problems, 'needs exactly one of "into" (share) or "size" (make groups)'];
      const by = round.into || round.size;
      if (round.total % by !== 0) problems.push("the total must share out with none left over");
      const other = round.total / by;
      if (round.into && other > 10) problems.push("each holder would get more than 10");
      if (round.size && (other < 2 || other > 6)) problems.push("the groups made should number 2 to 6");
      return problems;
    },
    chart(round) {
      const problems = [];
      const board = round.board;
      if (("answer" in round) === ("gaps" in round)) problems.push('needs exactly one of "answer" or "gaps"');
      let cells;
      if ("month" in board) {
        cells = Array.from({ length: board.days }, (_, i) => i + 1);
        if (!WEEKDAYS.includes(board.first)) problems.push("first is not a weekday");
        if ("gaps" in round) problems.push("a calendar board takes an answer, not gaps");
      } else {
        if (ones(board.from) !== 1 || ones(board.to) !== 0 || board.to <= board.from) {
          problems.push("a number board starts on a number ending in 1 and ends on a number ending in 0");
        }
        cells = [];
        for (let n = board.from; n <= board.to; n += 1) cells.push(n);
        if (board.only) {
          if (board.only.some((n) => !cells.includes(n))) problems.push('"only" has a number that is not on the board');
          cells = board.only;
        }
      }
      for (const n of [...(round.answer || []), ...(round.gaps || [])]) {
        if (!cells.includes(n)) problems.push(`${n} is not on the board`);
      }
      if (round.tray && round.gaps?.some((n) => !round.tray.includes(n))) problems.push("the tray must hold every missing number");
      if (round.tray && !round.gaps) problems.push("a tray goes with gaps");
      return problems;
    },
    graph(round) {
      const problems = [];
      const total = round.things.reduce((sum, thing) => sum + thing.count, 0);
      for (const thing of round.things) if (!has(thing.picture)) problems.push(`no picture called "${thing.picture}"`);
      if (new Set(round.things.map((thing) => thing.picture)).size !== round.things.length) problems.push("each thing must be a different picture");
      if (round.from !== "numbers" && total > 20) problems.push("a picture to count from holds 20 things at most");
      if (round.mark && !has(round.mark)) problems.push(`no picture called "${round.mark}"`);
      return problems;
    },
    clock() {
      return [];
    },
    // The pictures a sum names outside items.
    sumPictures(round) {
      const names = typeof round.with === "object" ? [round.with.picture, round.with.holder] : [];
      return names.filter((name) => name && !has(name)).map((name) => `no picture called "${name}"`);
    },
  };
}
