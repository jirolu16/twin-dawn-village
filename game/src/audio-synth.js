// Tiny WebAudio synth: no audio files, everything is generated.
let ctx = null; let muted = false;
export function setMuted(v) { muted = v; }
export function isMuted() { return muted; }
function tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slide = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const t = ctx.currentTime + when;
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
  } catch { /* audio is decoration only */ }
}
export const sfx = {
  found(streak = 1) { const base = 620 + Math.min(streak, 8) * 45; tone(base, 0.16, 'sine', 0.14); tone(base * 1.5, 0.22, 'sine', 0.11, 0.07); },
  wrong() { tone(170, 0.2, 'square', 0.06, 0, -70); },
  hint() { tone(880, 0.3, 'triangle', 0.09, 0, 440); },
  click() { tone(440, 0.06, 'triangle', 0.06); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.34, 'triangle', 0.12, i * 0.11)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, 0.3, 'sine', 0.1, i * 0.14)); },
};
