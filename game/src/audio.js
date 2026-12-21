// Tiny WebAudio sound kit: every sound is synthesized, no audio files, no network.
let ctx = null;

function audioContext() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.08) {
  const ac = audioContext();
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ac.currentTime + start);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(ac.currentTime + start);
  osc.stop(ac.currentTime + start + dur + 0.05);
}

function noiseBurst(start, dur, gain = 0.05, freq = 900) {
  const ac = audioContext();
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(ac.currentTime + start);
}

export const sfx = {
  click() { tone(660, 0, 0.07, 'triangle', 0.05); },
  pickup() { tone(880, 0, 0.12, 'sine', 0.07); tone(1318, 0.09, 0.18, 'sine', 0.06); },
  locked() { tone(160, 0, 0.14, 'square', 0.035); tone(140, 0.12, 0.16, 'square', 0.035); noiseBurst(0, 0.08, 0.04, 500); },
  unlock() { noiseBurst(0, 0.06, 0.06, 2400); tone(520, 0.05, 0.12, 'triangle', 0.07); tone(784, 0.16, 0.22, 'triangle', 0.07); },
  drawer() { noiseBurst(0, 0.35, 0.05, 420); },
  keypad() { tone(1046, 0, 0.08, 'sine', 0.06); },
  wrong() { tone(220, 0, 0.18, 'sawtooth', 0.03); tone(185, 0.16, 0.24, 'sawtooth', 0.03); },
  safe() { noiseBurst(0, 0.1, 0.07, 1800); noiseBurst(0.35, 0.5, 0.04, 300); tone(392, 0.4, 0.3, 'triangle', 0.06); },
  chime() { [659, 523, 587, 392].forEach((f, i) => tone(f, i * 0.42, 0.9, 'sine', 0.09)); },
  creak() { noiseBurst(0, 0.7, 0.035, 240); tone(98, 0, 0.7, 'sawtooth', 0.018); },
  win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.16, 0.7, 'triangle', 0.08)); },
  purr() { for (let i = 0; i < 6; i++) tone(58, i * 0.13, 0.1, 'sine', 0.06); },
};
