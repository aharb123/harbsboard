// Move sounds synthesised with Web Audio: nothing to download, works offline.
let context = null;
let enabled = true;

export function setSoundEnabled(value) { enabled = value; }

/** Browsers (iOS above all) only allow audio after a user gesture. */
export function unlockSound() {
  if (!enabled) return;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return;
  context ||= new Ctor();
  if (context.state !== 'running') context.resume().catch(() => {});
}

function knock(at, { freq, gain, length }) {
  const samples = Math.floor(context.sampleRate * length);
  const buffer = context.createBuffer(1, samples, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < samples; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / samples, 4);
  const source = context.createBufferSource();
  source.buffer = buffer;
  const filter = context.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = 1.4;
  const volume = context.createGain();
  volume.gain.value = gain;
  source.connect(filter).connect(volume).connect(context.destination);
  source.start(at);
}

function tone(at, freq, length = 0.14) {
  const osc = context.createOscillator();
  const volume = context.createGain();
  osc.frequency.value = freq;
  volume.gain.setValueAtTime(0.08, at);
  volume.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(volume).connect(context.destination);
  osc.start(at);
  osc.stop(at + length);
}

export function playMoveSound(move) {
  if (!enabled || !context || context.state !== 'running') return;
  const t = context.currentTime;
  if (move.captured) {
    knock(t, { freq: 1900, gain: 1.1, length: 0.06 });
    knock(t + 0.035, { freq: 700, gain: 1.3, length: 0.09 });
  } else {
    knock(t, { freq: 950, gain: 1.2, length: 0.07 });
    if (/^O-O/.test(move.san)) knock(t + 0.11, { freq: 800, gain: 1, length: 0.07 });
  }
  if (move.san.endsWith('#')) { tone(t + 0.08, 440, 0.3); tone(t + 0.2, 330, 0.4); }
  else if (move.san.endsWith('+')) tone(t + 0.06, 760);
}
