let ctx: AudioContext | undefined;

/** Call from a tap: a phone only lets a page make a sound later if it asked during one. */
export function readyChime() {
  try {
    ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    void ctx.resume();
  } catch { /* no sound on this device: the timer still shows */ }
}

/** Two soft notes, and a short buzz where the phone allows it. */
export function chime() {
  readyChime();
  try { navigator.vibrate?.([200, 100, 200]); } catch { /* not allowed */ }
  if (!ctx) return;
  const at = ctx.currentTime;
  for (const [i, hz] of [880, 660, 880, 660].entries()) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = hz;
    g.gain.setValueAtTime(0.16, at + i * 0.38);
    g.gain.exponentialRampToValueAtTime(0.001, at + i * 0.38 + 0.36);
    o.connect(g).connect(ctx.destination);
    o.start(at + i * 0.38);
    o.stop(at + i * 0.38 + 0.37);
  }
}
