// MARROWLIGHT v3 — sound.
// Every sound is synthesised with WebAudio: no files, no network, nothing to
// load. A click blip, a pickup chime, a solve arpeggio, a gull's cry and an
// ending sting. The context is created on the first gesture (browsers demand
// it) and stays silent until then; M mutes. Nothing here affects game state.
let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function audio() {
  if (muted) return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq, at, dur, type = 'sine', gain = 0.08) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0, ac.currentTime + at);
  g.gain.linearRampToValueAtTime(gain, ac.currentTime + at + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  osc.connect(g);
  g.connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.05);
}

export function clickSound() {
  tone(620, 0, 0.07, 'triangle', 0.05);
}

export function pickupSound() {
  tone(523, 0, 0.12, 'sine', 0.07);
  tone(784, 0.08, 0.16, 'sine', 0.07);
}

export function solveSound() {
  tone(392, 0, 0.14, 'sine', 0.08);
  tone(523, 0.1, 0.14, 'sine', 0.08);
  tone(659, 0.2, 0.22, 'sine', 0.08);
  tone(784, 0.3, 0.3, 'sine', 0.07);
}

export function failSound() {
  tone(220, 0, 0.16, 'triangle', 0.05);
  tone(185, 0.08, 0.2, 'triangle', 0.04);
}

export function gullSound() {
  // Two descending cries, the way gulls argue over nothing.
  tone(1180, 0, 0.12, 'sawtooth', 0.02);
  tone(980, 0.14, 0.16, 'sawtooth', 0.02);
}

export function endingSound(saved) {
  if (saved) {
    tone(523, 0, 0.3, 'sine', 0.09);
    tone(659, 0.25, 0.3, 'sine', 0.09);
    tone(784, 0.5, 0.5, 'sine', 0.09);
    tone(1046, 0.75, 0.7, 'sine', 0.08);
  } else {
    tone(392, 0, 0.4, 'sine', 0.08);
    tone(330, 0.35, 0.5, 'sine', 0.08);
    tone(262, 0.7, 0.8, 'sine', 0.07);
  }
}
