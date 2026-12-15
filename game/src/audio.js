// Twin Lanterns — all sound is synthesised with WebAudio: no audio files.
// A soft pentatonic chime climbs with your combo; mistakes thud; hints
// shimmer; clearing a world plays a little lantern festival arpeggio.

let ctx = null;
let master = null;
let muted = false;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
}

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, start, dur, type, gain, slideTo) {
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
  env.gain.setValueAtTime(0, start);
  env.gain.linearRampToValueAtTime(gain, start + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(env).connect(master);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

export function playFound(combo) {
  if (!ctx) return;
  const now = ctx.currentTime;
  const note = PENTA[Math.min(combo, PENTA.length - 1)];
  tone(note, now, 0.34, 'sine', 0.32);
  tone(note * 2, now + 0.02, 0.22, 'sine', 0.12);
  tone(note * 1.5, now + 0.07, 0.3, 'triangle', 0.16);
}

export function playWrong() {
  if (!ctx) return;
  const now = ctx.currentTime;
  tone(196, now, 0.22, 'triangle', 0.3, 147);
  tone(98, now, 0.26, 'sine', 0.32, 73.5);
}

export function playHint() {
  if (!ctx) return;
  const now = ctx.currentTime;
  [1567.98, 2093.0, 2637.02].forEach((f, i) => tone(f, now + i * 0.07, 0.3, 'sine', 0.1));
}

export function playClick() {
  if (!ctx) return;
  tone(880, ctx.currentTime, 0.07, 'triangle', 0.12);
}

export function playTick() {
  if (!ctx) return;
  tone(1174.66, ctx.currentTime, 0.06, 'square', 0.05);
}

export function playWin() {
  if (!ctx) return;
  const now = ctx.currentTime;
  [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, i) => {
    tone(f, now + i * 0.11, 0.5, 'sine', 0.26);
    tone(f / 2, now + i * 0.11, 0.5, 'triangle', 0.12);
  });
}

export function playLose() {
  if (!ctx) return;
  const now = ctx.currentTime;
  [392, 349.23, 311.13, 261.63].forEach((f, i) => tone(f, now + i * 0.17, 0.42, 'triangle', 0.24));
}
