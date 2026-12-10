// The rustle of a page while a finger slides it. The sound follows the hand:
// a slow slide whispers, a quick one swishes, and a still finger is silent.

import { paperHiss } from "./paper-sound.js";

const QUIET = 0.0001;
const LOUDEST = 0.5;
const HOLD = 0.08; // seconds the rustle lasts after the last movement

// Starts a rustle for one slide of a page. Call move() each time the page
// moves and stop() when the finger lets go.
export function startRustle(context, at = context.currentTime) {
  const { hiss, band, volume } = paperHiss(context);
  hiss.loop = true;
  hiss.playbackRate.value = 0.9 + Math.random() * 0.25;
  band.frequency.value = 1400;
  hiss.start(at, Math.random() * 0.4);
  let last = at;

  return {
    // step: how much of a whole turn the page moved since the last call.
    move(step, now = context.currentTime) {
      const gap = Math.min(0.2, Math.max(0.008, now - last));
      last = now;
      const speed = step / gap; // whole turns per second
      const loudness = Math.min(LOUDEST, 0.42 * Math.sqrt(speed));
      // Forget the fade that was waiting, follow the hand, then fade again
      // unless the next movement comes first.
      volume.gain.cancelScheduledValues(now);
      volume.gain.setTargetAtTime(Math.max(QUIET, loudness), now, 0.025);
      volume.gain.setTargetAtTime(QUIET, now + HOLD, 0.06);
      // A quicker slide sounds brighter.
      band.frequency.setTargetAtTime(1200 + 2200 * Math.min(1, speed), now, 0.05);
    },

    stop(now = context.currentTime) {
      volume.gain.cancelScheduledValues(now);
      volume.gain.setTargetAtTime(QUIET, now, 0.03);
      hiss.stop(now + 0.25);
    },
  };
}
