// Tiny synthesized sounds: footsteps, seed chimes, the seam humming.
let ctx = null;
export function wakeAudio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}
function tone(freq, dur, type = 'sine', gain = 0.06, slide = 0) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur);
}
export const sfx = {
  step: () => tone(90 + Math.random() * 30, 0.07, 'triangle', 0.025),
  seed: (n) => { tone(660 + n * 24, 0.22, 'sine', 0.07); tone(990 + n * 24, 0.3, 'sine', 0.04); },
  quest: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'triangle', 0.07), i * 110)),
  seam: () => tone(196, 1.4, 'sine', 0.05, 392),
  engine: () => tone(72, 0.5, 'sawtooth', 0.03, 60),
  jump: () => tone(300, 0.16, 'sine', 0.04, 220),
};
