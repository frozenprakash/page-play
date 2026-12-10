// The two page kinds that are not activities:
// "listen" (a poem or story page) and "together" (something to do with a grown-up).

import { el } from "../core/dom.js";
import { pictureEl } from "../core/pictures.js";
import { say } from "../core/audio.js";
import { cardSpeech } from "../core/spoken.js";

function list(className, heading, lines) {
  if (!lines?.length) return null;
  return el(
    "section",
    { class: className },
    el("h2", { text: heading }),
    el("ul", {}, lines.map((line) => el("li", { text: line })))
  );
}

export function grownupsNote(text) {
  if (!text) return null;
  return el("p", { class: "grownups" }, el("strong", { text: "For grown-ups: " }), text);
}

// Shows the card and calls onDone when the child taps the Done button.
export function showCard(root, page, onDone) {
  const isListen = page.kind === "listen";
  const speech = cardSpeech(page);

  root.replaceChildren(
    el(
      "article",
      { class: `card card-${page.kind}` },
      el("div", { class: "card-picture" }, pictureEl(page.picture)),
      el(
        "button",
        { class: "prompt", type: "button", "aria-label": "Hear it again", onclick: () => say(speech) },
        el("span", { class: "prompt-icon", "aria-hidden": "true", text: "🔊" }),
        el("span", { class: "prompt-text", text: page.say })
      ),
      isListen ? list("card-list", "Talk about it", page.talk) : null,
      isListen ? null : list("card-list", "You need", page.need),
      isListen ? null : list("card-list card-steps", "What to do", page.do),
      grownupsNote(page.grownups),
      el("button", { class: "big-button", type: "button", text: "Done ✓", onclick: onDone })
    )
  );
  say(speech);
}
