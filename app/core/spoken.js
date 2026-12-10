// The exact words the voice speaks, worked out in one place.
// The site uses these to speak. tools/make-voice.mjs uses them to know
// which lines need a ready-made sound file, so the two can never drift apart.

// What is spoken when a step starts: the step's own line leads into its first question.
export function openingLine(intro, firstSay) {
  if (intro && firstSay && firstSay !== intro) return `${intro} ${firstSay}`;
  return firstSay || intro || "";
}

// What is spoken on a listen or together card.
export function cardSpeech(page) {
  return page.kind === "listen" ? [page.say, ...(page.talk || [])].join(" ") : page.say;
}
