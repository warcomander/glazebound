// Tiny synthesized clay sounds — no assets, no network.
let ctx = null, muted = false;
export function toggleMute() { muted = !muted; return muted; }
export function blip(kind) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const notes = { move: [392, .07], hit: [160, .16], ko: [523, .3], splash: [300, .22],
      shove: [220, .14], select: [660, .06], win: [784, .45], hurt: [140, .2] }[kind] || [440, .1];
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = kind === 'hit' || kind === 'hurt' ? 'sawtooth' : 'triangle';
    o.frequency.setValueAtTime(notes[0], ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(Math.max(60, notes[0] * .6), ctx.currentTime + notes[1]);
    g.gain.setValueAtTime(.12, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + notes[1]);
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + notes[1]);
  } catch { /* audio is optional */ }
}
