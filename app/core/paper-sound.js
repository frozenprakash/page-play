// The sounds of a page, made from soft noise so no sound file is needed.
//   playPageTurn  a whole turn by itself: a swish as the paper lifts, a pat as it lands
//   playPageDrop  the end of a turn that a finger began: the rest of the way, then the pat
// The rustle while a finger slides the page is in paper-rustle.js.
//
// Every function takes the time to start at, so a sound can be laid out ahead.

let noise = null; // one second of hiss, made once and reused

function noiseBuffer(context) {
  if (noise && noise.sampleRate === context.sampleRate) return noise;
  noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
  const samples = noise.getChannelData(0);
  let last = 0;
  for (let i = 0; i < samples.length; i += 1) {
    // Smoothed a little, so it sounds like paper and not like a spray can.
    last = 0.6 * last + 0.4 * (Math.random() * 2 - 1);
    samples[i] = last;
  }
  return noise;
}

// Hiss -> band (the pitch of the swish) -> no rumble -> volume -> out.
// The caller shapes `band.frequency` and `volume.gain`, then starts `hiss`.
export function paperHiss(context) {
  const hiss = context.createBufferSource();
  hiss.buffer = noiseBuffer(context);

  const band = context.createBiquadFilter();
  band.type = "bandpass";
  band.Q.value = 0.9;

  const noRumble = context.createBiquadFilter();
  noRumble.type = "highpass";
  noRumble.frequency.value = 450;

  const volume = context.createGain();
  volume.gain.value = 0.0001;

  hiss.connect(band).connect(noRumble).connect(volume).connect(context.destination);
  return { hiss, band, volume };
}

// The page touching down: a short, low, soft puff.
function pat(context, at, loudness) {
  const { hiss, band, volume } = paperHiss(context);
  band.frequency.setValueAtTime(1300, at);
  band.frequency.exponentialRampToValueAtTime(700, at + 0.12);
  volume.gain.setValueAtTime(0.0001, at);
  volume.gain.exponentialRampToValueAtTime(loudness, at + 0.015);
  volume.gain.exponentialRampToValueAtTime(0.0001, at + 0.14);
  hiss.start(at, Math.random() * 0.4, 0.16);
}

export function playPageTurn(context, at = context.currentTime) {
  const vary = 0.9 + Math.random() * 0.25; // no two turns sound quite the same
  const length = 0.46;
  const { hiss, band, volume } = paperHiss(context);
  hiss.playbackRate.value = vary;

  // The swish rises in pitch as the page lifts and falls as it comes down.
  band.frequency.setValueAtTime(900 * vary, at);
  band.frequency.exponentialRampToValueAtTime(3600 * vary, at + 0.16);
  band.frequency.exponentialRampToValueAtTime(1500 * vary, at + length);

  // Loudness: up quickly (the lift), down, a small bump (the landing), then gone.
  volume.gain.setValueAtTime(0.0001, at);
  volume.gain.exponentialRampToValueAtTime(0.55, at + 0.07);
  volume.gain.exponentialRampToValueAtTime(0.14, at + 0.24);
  volume.gain.exponentialRampToValueAtTime(0.34, at + 0.31);
  volume.gain.exponentialRampToValueAtTime(0.0001, at + length);
  hiss.start(at, Math.random() * 0.4, length);
}

// The finger let go. The page travels the rest of its way by itself:
//   rest     how much of a whole turn it still has to go (0 to 1)
//   seconds  how long that takes
//   turned   true if it lands on the far side, false if it falls back
export function playPageDrop(context, { rest, seconds, turned }, at = context.currentTime) {
  const soft = turned ? 1 : 0.6; // a page that falls back lands more gently
  if (rest > 0.03 && seconds > 0.05) {
    const { hiss, band, volume } = paperHiss(context);
    band.frequency.setValueAtTime(2600, at);
    band.frequency.exponentialRampToValueAtTime(1400, at + seconds);
    volume.gain.setValueAtTime(0.0001, at);
    volume.gain.exponentialRampToValueAtTime((0.12 + 0.36 * rest) * soft, at + Math.min(0.06, seconds / 3));
    volume.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
    hiss.start(at, Math.random() * 0.4, seconds + 0.02);
  }
  pat(context, at + Math.max(0, seconds - 0.03), 0.3 * soft);
}
