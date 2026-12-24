// Procedural WebAudio: sword swings, bow shots, pickups, quest chimes and a gentle lute loop.
// No audio files — every sound is synthesized, so the game plays fully offline.

let ctx = null;
let master = null;
let musicTimer = 0;
let noteIndex = 0;

export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.32;
    master.connect(ctx.destination);
  } catch { ctx = null; }
}

function tone(freq, dur, type = 'sine', vol = 0.5, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, vol, filterFreq) {
  if (!ctx) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(master);
  src.start();
}

export const sfx = {
  swing() { noiseBurst(0.14, 0.35, 1800); },
  hit() { tone(160, 0.12, 'square', 0.35, 70); noiseBurst(0.08, 0.25, 900); },
  bow() { tone(720, 0.16, 'sawtooth', 0.12, 240); },
  hurt() { tone(220, 0.22, 'sawtooth', 0.4, 90); },
  pickup() { tone(880, 0.12, 'sine', 0.4); tone(1318, 0.18, 'sine', 0.35, null, 0.08); },
  coin() { tone(1568, 0.09, 'square', 0.16); tone(2093, 0.16, 'square', 0.14, null, 0.07); },
  quest() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.34, 'triangle', 0.42, null, i * 0.13)); },
  levelup() { [392, 523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.4, 'triangle', 0.4, null, i * 0.1)); },
  potion() { tone(420, 0.25, 'sine', 0.35, 840); },
  dash() { noiseBurst(0.2, 0.22, 700); },
  horse() { tone(180, 0.1, 'square', 0.18, 120); tone(150, 0.12, 'square', 0.16, 100, 0.13); },
  splash() { noiseBurst(0.35, 0.2, 500); },
  roar() { tone(82, 0.9, 'sawtooth', 0.6, 55); tone(123, 0.9, 'square', 0.3, 70, 0.05); },
  victory() { [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, 0.55, 'triangle', 0.45, null, i * 0.18)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.6, 'triangle', 0.4, null, i * 0.24)); },
};

const LUTE = [262, 330, 392, 494, 392, 330, 294, 370, 440, 370, 330, 262];
export function updateMusic(dt, playing) {
  if (!ctx || !playing) return;
  musicTimer -= dt;
  if (musicTimer <= 0) {
    musicTimer = 0.62;
    tone(LUTE[noteIndex % LUTE.length], 0.55, 'triangle', 0.11);
    if (noteIndex % 4 === 0) tone(LUTE[noteIndex % LUTE.length] / 2, 1.1, 'sine', 0.09);
    noteIndex++;
  }
}
