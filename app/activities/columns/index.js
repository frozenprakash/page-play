// columns: a sum written in tens and ones columns. The child fills the ones box, then the
// tens box, from a pad of digits. Carrying is shown; borrowing starts with "open a ten".

import { runRounds } from "../shared/rounds.js";
import { useStyle } from "../shared/style.js";
import { buildSheet } from "./sheet.js";
import { buildModel } from "./model.js";
import { openTenButton } from "./open-ten.js";

useStyle(import.meta.url);

const MINUS = "−"; // a real minus sign, wider than a hyphen

// Fixed lines, so each can have a ready-made sound file.
const HINTS = {
  openFirst: "There are not enough ones. Open a ten first.",
  ones: { "+": "Add the ones first.", "-": "Take away the ones first." },
  tens: { "+": "Now add the tens.", "-": "Now take away the tens." },
  carried: "Do not forget the one you carried.",
  opened: "You opened a ten. There is one ten less now.",
};

// What the child has to do for this sum.
function planFor({ a, b, op }) {
  const minus = op === "-";
  const result = minus ? a - b : a + b;
  const carry = !minus && (a % 10) + (b % 10) >= 10;
  return {
    carry,
    borrow: minus && a % 10 < b % 10,
    ones: result % 10,
    tens: Math.floor(result / 10),
    // Two small numbers with nothing to carry leave the tens column empty: the ones finish the sum.
    hasTens: a >= 10 || b >= 10 || carry,
  };
}

function drawRound(round, api) {
  const { el, sfx } = api.tools;
  const plan = planFor(round);
  const sign = round.op === "-" ? MINUS : "+";
  const sheet = buildSheet(el, { a: round.a, b: round.b, sign, rupees: round.rupees === true });
  const frame = el("div", { class: "col-round" });
  const model = round.model === "bundles" ? buildModel(el, frame, { a: round.a, b: round.b, sign }) : null;
  let place = "ones"; // the box being filled
  let locked = plan.borrow; // true until the child has opened a ten

  const openTen = plan.borrow
    ? openTenButton(el, () => {
        locked = false;
        sfx("tap");
        sheet.openTen();
        model?.openTen();
        sheet.setActive(place);
      })
    : null;

  function hintFor() {
    if (place === "ones") return HINTS.ones[round.op];
    if (plan.carry) return HINTS.carried;
    return plan.borrow ? HINTS.opened : HINTS.tens[round.op];
  }

  function press(digit, key) {
    if (locked) {
      // Point at the button the child has to tap first.
      openTen.classList.remove("is-nudged");
      void openTen.offsetWidth; // restart the shake
      openTen.classList.add("is-nudged");
      return api.wrong(HINTS.openFirst);
    }
    if (digit !== plan[place]) {
      key.classList.add("is-wrong");
      setTimeout(() => key.classList.remove("is-wrong"), 600);
      return api.wrong(round.hint || hintFor());
    }
    sheet.fill(place, digit, place === "tens" && digit === 0);
    if (place === "tens" || !plan.hasTens) {
      sheet.setActive(null);
      return api.correct();
    }
    sfx("tap");
    if (plan.carry) sheet.carry();
    place = "tens";
    sheet.setActive(place);
  }

  const pad = el("div", { class: "col-pad" });
  for (let digit = 0; digit <= 9; digit += 1) {
    const key = el("button", { class: "tile col-key", type: "button", text: String(digit) });
    key.addEventListener("click", () => press(digit, key));
    pad.append(key);
  }

  if (openTen) frame.classList.add("has-open");
  frame.append(el("div", { class: "col-work" }, sheet.node, openTen), pad);
  api.stage.append(frame);
  sheet.setActive(place, locked);
}

export default {
  start(ctx) {
    return runRounds(ctx, drawRound);
  },
};
