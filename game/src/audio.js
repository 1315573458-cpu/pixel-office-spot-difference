// Tiny synthesized sound effects — no audio files, everything is an
// oscillator blip so the game stays fully offline.

let ctx = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = "sine", gain = 0.16) {
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const env = ac.createGain();
  const t = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  env.gain.setValueAtTime(0, t);
  env.gain.linearRampToValueAtTime(gain, t + 0.015);
  env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(env).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export const sfx = {
  found(combo = 1) {
    const base = 660 + Math.min(combo, 6) * 60;
    tone(base, 0, 0.16, "sine", 0.2);
    tone(base * 1.5, 0.07, 0.22, "sine", 0.18);
    tone(base * 2, 0.14, 0.28, "triangle", 0.12);
  },
  wrong() {
    tone(180, 0, 0.18, "square", 0.07);
    tone(140, 0.09, 0.22, "square", 0.07);
  },
  hint() {
    tone(990, 0, 0.14, "triangle", 0.14);
    tone(1320, 0.1, 0.2, "triangle", 0.12);
  },
  tick() {
    tone(1180, 0, 0.05, "square", 0.045);
  },
  levelClear() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.3, "triangle", 0.16));
  },
  gameOver() {
    [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.34, "triangle", 0.15));
  },
  win() {
    [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.12, 0.36, "triangle", 0.16));
  },
};
