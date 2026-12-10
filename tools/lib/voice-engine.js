// Runs the Kokoro voice model (through Python) and ffmpeg to turn lines of text into MP3 files.

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";

// Where the tools are. Each can be set with an environment variable; the defaults
// are where HyperFrames (https://hyperframes.heygen.com) keeps its copy of Kokoro.
const cache = join(homedir(), ".cache", "hyperframes");
const windows = process.platform === "win32";
export const PATHS = {
  python: process.env.PAGEPLAY_PYTHON || join(cache, "tts-venv", windows ? "Scripts/python.exe" : "bin/python"),
  model: process.env.PAGEPLAY_KOKORO_MODEL || join(cache, "tts", "models", "kokoro-v1.0.onnx"),
  voices: process.env.PAGEPLAY_KOKORO_VOICES || join(cache, "tts", "voices", "voices-v1.0.bin"),
  ffmpeg: process.env.PAGEPLAY_FFMPEG || "ffmpeg",
};

export function missingTools() {
  return ["python", "model", "voices"].filter((name) => !existsSync(PATHS[name])).map((name) => `${name}: ${PATHS[name]}`);
}

function run(command, args) {
  const result = spawnSync(command, args, { encoding: "utf8" });
  if (result.error || result.status !== 0) {
    throw new Error(`${command} failed: ${result.error?.message || result.stderr?.slice(-600)}`);
  }
}

// How a line should be read aloud. A sum card such as "9 - 2" is shown with
// signs but must be spoken with words, or the voice may skip the sign.
export function readAloud(text) {
  const part = "(\\d|\\?)"; // a number, or the "?" that stands for the missing one
  const sign = (marks, word) => [new RegExp(`${part}\\s*[${marks}]\\s*(?=\\d|\\?)`, "g"), `$1 ${word} `];
  return text
    .replace(...sign("+", "plus"))
    .replace(...sign("\\-−", "minus"))
    .replace(...sign("×", "times"))
    .replace(/\s*=\s*/g, " equals ")
    .replace(/(^|\s)\?(?=\s|$)/g, "$1what");
}

// Speaks each { text, file } job and saves it as an MP3 at job.file.
export function speakLines(jobs, settings) {
  const work = mkdtempSync(join(tmpdir(), "pageplay-voice-"));
  try {
    const items = jobs.map((job, i) => ({ text: readAloud(job.text), out: join(work, `line-${i}.wav`) }));
    const jobsPath = join(work, "jobs.json");
    writeFileSync(jobsPath, JSON.stringify({ voice: settings.voice, speed: settings.speed, lang: settings.lang, items }));
    run(PATHS.python, ["tools/voice/synth.py", PATHS.model, PATHS.voices, jobsPath]);
    jobs.forEach((job, i) => {
      // Mono MP3, with the silence before the first word cut off so the voice answers at once.
      run(PATHS.ffmpeg, [
        "-y", "-loglevel", "error", "-i", items[i].out,
        "-af", "silenceremove=start_periods=1:start_silence=0.03:start_threshold=-45dB",
        "-ac", "1", "-b:a", settings.bitrate, job.file,
      ]);
    });
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}
