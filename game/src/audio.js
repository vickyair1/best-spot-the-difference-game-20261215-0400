// Twinlight Atelier — synthesized sound: find chimes that climb with the combo,
// a soft miss thud, hint shimmer, clock ticks and a small win fanfare. No audio files.
let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(value) { muted = !!value; }
export function isMuted() { return muted; }
export function unlockAudio() { if (!muted) ensureContext(); }

function tone(freq, { at = 0, dur = 0.22, type = 'sine', gain = 0.16, slideTo = null } = {}) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

export function playFind(combo) {
  const step = PENTA[Math.min(combo - 1, PENTA.length - 1)];
  tone(step, { dur: 0.28, type: 'triangle', gain: 0.2 });
  tone(step * 2, { at: 0.05, dur: 0.2, gain: 0.07 });
  tone(step * 1.5, { at: 0.1, dur: 0.24, type: 'triangle', gain: 0.1 });
}

export function playMiss() {
  tone(160, { dur: 0.18, type: 'sine', gain: 0.14, slideTo: 90 });
}

export function playHint() {
  tone(1567.98, { dur: 0.3, gain: 0.06 });
  tone(2093.0, { at: 0.09, dur: 0.34, gain: 0.05 });
  tone(2637.02, { at: 0.18, dur: 0.3, gain: 0.035 });
}

export function playTick() {
  tone(1180, { dur: 0.06, type: 'square', gain: 0.035 });
}

export function playWin() {
  [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) =>
    tone(f, { at: i * 0.11, dur: 0.42, type: 'triangle', gain: 0.16 }));
  tone(261.63, { dur: 0.8, type: 'triangle', gain: 0.08 });
}

export function playLose() {
  [392, 349.23, 311.13, 261.63].forEach((f, i) =>
    tone(f, { at: i * 0.16, dur: 0.34, type: 'triangle', gain: 0.12 }));
}

export function playClick() {
  tone(740, { dur: 0.07, type: 'triangle', gain: 0.06 });
}
