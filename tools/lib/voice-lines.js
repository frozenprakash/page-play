// Works out every line the site can speak: the lines in the pages,
// the fixed lines in the code, and the numbers and labels spoken when a tile is tapped.

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { openingLine, cardSpeech } from "../../app/core/spoken.js";

const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));

function pageFiles(folder) {
  const found = [];
  for (const name of readdirSync(folder)) {
    const path = join(folder, name);
    if (statSync(path).isDirectory()) found.push(...pageFiles(path));
    else if (/^page-\d+\.json$/.test(name)) found.push(path);
  }
  return found;
}

// Labels, words and numbers that are spoken when a child taps them.
function tappedWords(value, add) {
  if (Array.isArray(value)) return value.forEach((entry) => tappedWords(entry, add));
  if (value === null || typeof value !== "object") {
    if (typeof value === "number") add(String(value));
    return;
  }
  if (typeof value.label === "string") add(value.label);
  if (typeof value.text === "string" || typeof value.text === "number") add(String(value.text));
  if (typeof value.number === "number") add(String(value.number));
  const holders = [
    "options", "show", "items", "item", "pairs", "left", "right", "bins", "cards", "sequence", "tray",
    "pieces", "row", "fill", "things", "choices",
  ];
  for (const key of holders) {
    if (key in value) tappedWords(value[key], add);
  }
}

function pageLines(page, add) {
  if (page.kind !== "activity") return add(cardSpeech(page));
  for (const step of page.steps || []) {
    const rounds = step.data?.rounds || [];
    add(openingLine(step.say, rounds[0]?.say));
    add(step.say);
    for (const round of rounds) {
      add(round.say);
      add(round.hint);
      tappedWords(round, add);
    }
  }
}

// Every line, sorted, each one once.
export function collectLines() {
  const lines = new Set();
  const add = (text) => {
    if (typeof text === "string" && text.trim()) lines.add(text);
  };
  const fixed = readJson("assets/shared/voice/app-lines.json");
  fixed.lines.forEach(add);
  for (let n = 0; n <= fixed.numbersUpTo; n += 1) add(String(n));
  for (const path of pageFiles("content")) pageLines(readJson(path), add);
  return [...lines].sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
}
