// The voice and the small sounds.
// The voice plays a ready-made sound file when one exists for the line,
// and falls back to the device's own speech when it does not.

import { playPageTurn } from "./paper-sound.js";

const VOICE_ROOT = new URL("../../assets/shared/voice/", import.meta.url);
let voiceIndex = null; // line of text -> file name
let playing = null;

export async function loadVoiceIndex() {
  try {
    const response = await fetch(new URL("index.json", VOICE_ROOT));
    if (response.ok) voiceIndex = await response.json();
  } catch {
    voiceIndex = null;
  }
}

export function stopSpeaking() {
  if (playing) {
    playing.pause();
    playing = null;
  }
  if ("speechSynthesis" in window) speechSynthesis.cancel();
}

function playFile(file) {
  return new Promise((resolve) => {
    playing = new Audio(new URL(file, VOICE_ROOT));
    playing.onended = playing.onerror = () => resolve();
    playing.play().catch(() => resolve());
  });
}

function pickVoice() {
  const voices = speechSynthesis.getVoices();
  const wanted = ["en-IN", "en-GB", "en-US", "en"];
  for (const tag of wanted) {
    const voice = voices.find((v) => v.lang.replace("_", "-").startsWith(tag));
    if (voice) return voice;
  }
  return null;
}

function speakWithDevice(text) {
  return new Promise((resolve) => {
    if (!("speechSynthesis" in window)) return resolve();
    const line = new SpeechSynthesisUtterance(text);
    const voice = pickVoice();
    if (voice) line.voice = voice;
    line.lang = voice?.lang || "en-IN";
    line.rate = 0.9;
    line.onend = line.onerror = () => resolve();
    // Some phones never report the end; do not wait for ever.
    setTimeout(resolve, 1500 + text.length * 90);
    speechSynthesis.speak(line);
  });
}

// Speaks a line. Anything already being said is stopped first.
export function say(text) {
  if (!text) return Promise.resolve();
  stopSpeaking();
  const file = voiceIndex?.[text];
  return file ? playFile(file) : speakWithDevice(text);
}

// Short sounds, made with tones so no sound files are needed.
// "turn" is the page-turn sound, made in paper-sound.js.
const TUNES = {
  tap: [[660, 0.05]],
  good: [[523, 0.09], [784, 0.14]],
  oops: [[262, 0.16]],
  win: [[523, 0.1], [659, 0.1], [784, 0.1], [1047, 0.22]],
};
let audioContext = null;

export function sfx(name) {
  const tune = TUNES[name];
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context || (!tune && name !== "turn")) return;
  audioContext ||= new Context();
  if (name === "turn") return playPageTurn(audioContext);
  let time = audioContext.currentTime;
  for (const [frequency, length] of tune) {
    const tone = audioContext.createOscillator();
    const volume = audioContext.createGain();
    tone.type = "triangle";
    tone.frequency.value = frequency;
    volume.gain.setValueAtTime(0.18, time);
    volume.gain.exponentialRampToValueAtTime(0.001, time + length);
    tone.connect(volume).connect(audioContext.destination);
    tone.start(time);
    tone.stop(time + length);
    time += length;
  }
}
