// The sound of a page turning, made from soft noise so no sound file is needed.
// A page turn is a short swish as the paper lifts and a softer pat as it lands.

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

export function playPageTurn(context) {
  const now = context.currentTime;
  const vary = 0.9 + Math.random() * 0.25; // no two turns sound quite the same
  const length = 0.46;

  const hiss = context.createBufferSource();
  hiss.buffer = noiseBuffer(context);
  hiss.playbackRate.value = vary;

  // The swish rises in pitch as the page lifts and falls as it comes down.
  const band = context.createBiquadFilter();
  band.type = "bandpass";
  band.Q.value = 0.9;
  band.frequency.setValueAtTime(900 * vary, now);
  band.frequency.exponentialRampToValueAtTime(3600 * vary, now + 0.16);
  band.frequency.exponentialRampToValueAtTime(1500 * vary, now + length);

  const noRumble = context.createBiquadFilter();
  noRumble.type = "highpass";
  noRumble.frequency.value = 450;

  // Loudness: up quickly (the lift), down, a small bump (the landing), then gone.
  const volume = context.createGain();
  volume.gain.setValueAtTime(0.0001, now);
  volume.gain.exponentialRampToValueAtTime(0.55, now + 0.07);
  volume.gain.exponentialRampToValueAtTime(0.14, now + 0.24);
  volume.gain.exponentialRampToValueAtTime(0.34, now + 0.31);
  volume.gain.exponentialRampToValueAtTime(0.0001, now + length);

  hiss.connect(band).connect(noRumble).connect(volume).connect(context.destination);
  hiss.start(now, Math.random() * 0.4, length);
}
