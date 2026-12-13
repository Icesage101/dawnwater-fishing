// Synthesized WebAudio: water lapping, cast whoosh, bite plip, reel clicks,
// a landing splash and a small major arpeggio. No audio files.
let ctx = null, master = null;
export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    lapWater();
  } catch { ctx = null; }
}
function tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, vol, filterFreq, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = filterFreq;
  const g = ctx.createGain(); g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(master); src.start(t);
}
function lapWater() {
  if (!ctx) return;
  noise(1.6, 0.035, 420);
  setTimeout(lapWater, 1700 + Math.random() * 1400);
}
export const sfx = {
  cast() { noise(0.35, 0.16, 1800); },
  plip() { tone(620, 0.14, 'sine', 0.22, 240); noise(0.12, 0.1, 900); },
  bite() { tone(880, 0.1, 'triangle', 0.25); tone(1174, 0.16, 'triangle', 0.25, null, 0.09); },
  reel() { tone(1500 + Math.random() * 500, 0.03, 'square', 0.045); },
  surge() { noise(0.4, 0.18, 700); tone(196, 0.35, 'sawtooth', 0.06, 147); },
  splash() { noise(0.5, 0.3, 1100); tone(330, 0.3, 'sine', 0.15, 165); },
  landed() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.32, 'triangle', 0.2, null, i * 0.11)); },
  snap() { tone(1400, 0.08, 'square', 0.2, 300); noise(0.2, 0.2, 2400); },
  coin() { tone(1318, 0.12, 'triangle', 0.18); tone(1760, 0.22, 'triangle', 0.18, null, 0.08); },
  quest() { [784, 988, 1174].forEach((f, i) => tone(f, 0.28, 'sine', 0.2, null, i * 0.1)); },
};
