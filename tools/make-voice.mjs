// Makes the ready-made voice files: one small MP3 for every line the site speaks.
// Only lines that have no file yet are made, so it is quick to run again after adding pages.
//
// Run from the repository root:
//   node tools/make-voice.mjs          make the missing files, remove unused ones
//   node tools/make-voice.mjs --check  only report; exits with 1 if any line has no file
//   node tools/make-voice.mjs --part 2/6   make only every sixth missing line, starting at the second.
//       Speaking uses one processor core, so run several parts at once (1/6 to 6/6, each in its own
//       terminal) to go faster, then run once more with no --part to tidy up.
//
// It needs Python with kokoro-onnx and soundfile, the Kokoro model files, and ffmpeg.
// See assets/shared/voice/README.md.

import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { collectLines } from "./lib/voice-lines.js";
import { missingTools, speakLines } from "./lib/voice-engine.js";

const FOLDER = "assets/shared/voice";
const BATCH = 60; // lines spoken per run of the model; the index is saved after each batch
const settings = JSON.parse(readFileSync(`${FOLDER}/voice.json`, "utf8"));
const checkOnly = process.argv.includes("--check");
const partAt = process.argv.indexOf("--part");
const [part, parts] = partAt > 0 ? process.argv[partAt + 1].split("/").map(Number) : [1, 1];

// A readable, stable file name: the first words of the line plus a short code.
// The code changes when the words or the voice settings change, so the file is remade.
function fileFor(text) {
  const words = text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 36).replace(/-$/, "");
  const key = [settings.voice, settings.speed, settings.lang, text].join("|");
  const code = createHash("sha1").update(key).digest("hex").slice(0, 6);
  return `lines/${words || "line"}-x${code}.mp3`;
}

const lines = collectLines();
const index = Object.fromEntries(lines.map((text) => [text, fileFor(text)]));
const wanted = new Set(Object.values(index));
const todo = lines.filter((text) => !existsSync(`${FOLDER}/${index[text]}`)).filter((_, i) => i % parts === part - 1);
const unused = readdirSync(`${FOLDER}/lines`).filter((name) => name.endsWith(".mp3") && !wanted.has(`lines/${name}`));

function saveIndex() {
  const ready = Object.fromEntries(Object.entries(index).filter(([, file]) => existsSync(`${FOLDER}/${file}`)));
  writeFileSync(`${FOLDER}/index.json`, `${JSON.stringify(ready, null, 2)}\n`);
}

if (checkOnly) {
  console.log(`${lines.length} lines, ${todo.length} without a voice file, ${unused.length} unused files.`);
  for (const text of todo.slice(0, 20)) console.log(`  no file: ${text}`);
  process.exit(todo.length > 0 ? 1 : 0);
}

const missing = missingTools();
if (todo.length > 0 && missing.length > 0) {
  console.log(`Cannot make voice files. Not found:\n  ${missing.join("\n  ")}`);
  process.exit(1);
}

for (let start = 0; start < todo.length; start += BATCH) {
  const batch = todo.slice(start, start + BATCH);
  speakLines(batch.map((text) => ({ text, file: `${FOLDER}/${index[text]}` })), settings);
  saveIndex();
  console.log(`${Math.min(start + BATCH, todo.length)} of ${todo.length} made`);
}
if (parts > 1) {
  console.log(`Part ${part} of ${parts} done: ${todo.length} made.`);
} else {
  for (const name of unused) rmSync(`${FOLDER}/lines/${name}`);
  saveIndex();
  console.log(`${lines.length} lines have a voice file. ${todo.length} made, ${unused.length} unused removed.`);
}
