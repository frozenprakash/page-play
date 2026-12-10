// share: share a pile out equally, one thing at a time, or pull it apart into equal groups.
// When the pile is empty, tap how many each one got, or how many groups were made.

import { runRounds } from "../shared/rounds.js";
import { useStyle } from "../shared/style.js";
import { makePile } from "./pile.js";
import { makeHolders } from "./holders.js";
import { askHowMany } from "./ask.js";
import { fly } from "./fly.js";

useStyle(import.meta.url);

// Fixed lines, so each can have a ready-made sound file.
const ASK_EACH = "How many does each one get?";
const ASK_GROUPS = "How many groups did you make?";
const NOT_EQUAL = "They do not all have the same. Take one back and give it to another.";
const COUNT_ONE = "Look at just one of them. Count what it has.";
const COUNT_GROUPS = "Count the groups, not the things in them.";

const MOST_EACH = 10; // one holder takes no more than this
const LANDING = 350; // ms: lets the last thing arrive before the question comes

// Plays the little shake on something that cannot be used just now.
function nudge(node) {
  node.classList.remove("share-nudged");
  void node.offsetWidth; // restart the shake
  node.classList.add("share-nudged");
}

function drawRound(round, api) {
  const { el, sfx } = api.tools;
  const grouping = !round.into; // making groups of `size`; otherwise sharing onto `into` holders
  const count = grouping ? Math.ceil(round.total / round.size) : round.into;
  const each = grouping ? round.size : Math.ceil(round.total / round.into);
  let asking = false; // true once the pile is empty and the question is being asked
  let made = 0; // groups made so far
  let timer = null;
  api.onCleanup(() => clearTimeout(timer));

  const pile = makePile(api, round, grouping);
  const holders = makeHolders(api, round, { count, roomFor: each, tappable: !grouping, give, takeBack });
  const top = el("div", { class: "share-top" }, pile.node);

  // The pile is empty, so its place is free for the number buttons.
  function ask() {
    asking = true;
    api.clearHint();
    holders.lock();
    const question = grouping
      ? { question: ASK_GROUPS, answer: count, hint: COUNT_GROUPS }
      : { question: ASK_EACH, answer: each, hint: COUNT_ONE };
    timer = setTimeout(() => top.replaceChildren(askHowMany(api, question)), LANDING);
  }

  // Sharing: one thing goes from the pile to holder `i`.
  function give(i) {
    if (asking) return;
    if (pile.left() === 0) return nudge(pile.node); // nothing left to give
    if (holders.counts()[i] >= MOST_EACH) return nudge(holders.card(i));
    holders.add(i, pile.take());
    sfx("tap");
    if (pile.left() > 0) return;
    const counts = holders.counts();
    if (counts.every((n) => n === counts[0])) ask();
    else api.wrong(round.hint || NOT_EQUAL);
  }

  // Sharing: the newest thing on holder `i` goes back to the pile.
  function takeBack(i) {
    if (asking || holders.counts()[i] === 0) return;
    const from = holders.remove(i);
    fly(pile.putBack(), from);
    sfx("tap");
  }

  // Grouping: each tap on the pile takes `size` things out as a new group.
  // Sharing: the pile itself does nothing, so point at the holders instead.
  pile.node.addEventListener("click", () => {
    if (asking) return;
    if (!grouping) return nudge(holders.node);
    const from = [];
    while (from.length < round.size && pile.left() > 0) from.push(pile.take());
    holders.reveal(made, from);
    made += 1;
    sfx("tap");
    if (pile.left() === 0) ask();
  });

  api.stage.append(top, holders.node);
}

export default {
  start(ctx) {
    return runRounds(ctx, drawRound);
  },
};
