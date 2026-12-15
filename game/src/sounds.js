// Tiny WebAudio synth: every sound is made in code, no audio files.
let ac = null;
let muted = false;

export function setMuted(v) { muted = v; }
export function isMuted() { return muted; }

function ctx() {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ac = new AC();
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}

function tone(freq, dur, type = 'sine', gain = 0.12, delay = 0, slide = 0) {
  if (muted) return;
  const a = ctx();
  if (!a) return;
  const t = a.currentTime + delay;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export const sfx = {
  found(combo = 1) {
    const base = 620 + Math.min(combo, 8) * 45;
    tone(base, 0.16, 'sine', 0.14);
    tone(base * 1.5, 0.22, 'sine', 0.11, 0.07);
    tone(base * 2, 0.28, 'triangle', 0.07, 0.14);
  },
  wrong() { tone(180, 0.22, 'sawtooth', 0.05, 0, -70); },
  hint() { tone(880, 0.3, 'sine', 0.08); tone(1174, 0.36, 'sine', 0.07, 0.1); },
  click() { tone(440, 0.07, 'triangle', 0.06); },
  tick() { tone(980, 0.06, 'square', 0.03); },
  clear() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.34, 'triangle', 0.11, i * 0.11)); },
  win() { [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, 0.4, 'triangle', 0.11, i * 0.13)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, 0.36, 'sine', 0.1, i * 0.16)); },
};
