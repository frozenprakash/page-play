// clock: set the clock. Tap a number and the short hand turns to it.

import { runRounds } from "../shared/rounds.js";
import { renderItem } from "../shared/items.js";
import { useStyle } from "../shared/style.js";
import { clockEl, hourSpot } from "../shared/clockface.js";

useStyle(import.meta.url);

// A fixed line, so it can have a ready-made sound file.
const HINT = "The short hand shows the hour. Tap that number.";
const TURN = 450; // ms the hand takes to turn; style.css uses the same time
const BIGGEST = 380; // px: the clock grows no wider than this
const KEY_RADIUS = 36; // how far out the number buttons sit, in hundredths of the clock's width

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function drawRound(round, api) {
  const { el, sfx } = api.tools;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let busy = false; // true while the hand is turning, and after the right answer
  let ended = false;
  let angle = 0; // where the short hand points, in degrees; it may pass 360
  api.onCleanup(() => (ended = true));

  // The same drawing as the clock item, without its numbers: the numbers here are buttons.
  const face = clockEl(12, { numbers: false });
  const hand = face.querySelector(".clock-short");
  // Hidden until the first tap, so the clock does not show twelve o'clock before the child has set anything.
  hand.style.opacity = "0";
  const dial = el("div", { class: "clock-dial" }, face);
  for (let hour = 1; hour <= 12; hour += 1) {
    const { x, y } = hourSpot(hour, KEY_RADIUS);
    const key = el("button", { class: "clock-key", type: "button", text: String(hour), style: `left:${x}%;top:${y}%` });
    key.addEventListener("click", () => tap(hour, key));
    dial.append(key);
  }

  // The clock is as big as the room left for it. Its buttons and numbers grow with it (see --dial in style.css).
  const room = el("div", { class: "clock-room" }, dial);
  const watcher = new ResizeObserver(() => {
    const size = Math.min(room.clientWidth, room.clientHeight, BIGGEST);
    if (size > 0) room.style.setProperty("--dial", `${size}px`);
  });
  watcher.observe(room);
  api.onCleanup(() => watcher.disconnect());

  // Turns the short way round, so going from 11 to 1 does not swing back past 6.
  function turnTo(hour) {
    const swing = ((((hour % 12) * 30 - angle) % 360) + 540) % 360 - 180;
    angle += swing;
    hand.style.transform = `rotate(${angle}deg)`;
    hand.style.opacity = "1";
  }

  async function tap(hour, key) {
    if (busy) return;
    busy = true;
    sfx("tap");
    turnTo(hour);
    await wait(calm ? 0 : TURN); // let the child see the hand arrive before saying right or wrong
    if (ended) return;
    if (hour === round.hour) {
      key.classList.add("is-right");
      return api.correct();
    }
    busy = false;
    key.classList.add("is-wrong");
    setTimeout(() => key.classList.remove("is-wrong"), 600);
    api.wrong(round.hint || HINT);
  }

  if (round.show?.length) {
    api.stage.append(el("div", { class: "clock-show" }, round.show.map((item) => renderItem(item))));
  }
  api.stage.append(room);
}

export default {
  start(ctx) {
    return runRounds(ctx, drawRound);
  },
};
