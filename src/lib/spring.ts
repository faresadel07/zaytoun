/** Moves a value to a target like a critically damped spring, starting at the speed the finger left it with. */
export function spring(o: { from: number; to: number; velocity?: number; response?: number; near?: number; onStep: (v: number) => void; onEnd?: () => void }): () => void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { o.onStep(o.to); o.onEnd?.(); return () => {}; }
  const w = (2 * Math.PI) / (o.response ?? 0.34);
  const a = o.from - o.to;
  const b = (o.velocity ?? 0) + w * a;
  let start = 0; let frame = 0;
  const step = (now: number) => {
    start ||= now;
    const t = (now - start) / 1000;
    const x = (a + b * t) * Math.exp(-w * t);
    if (t > 0.05 && Math.abs(x) < (o.near ?? 0.4)) { o.onStep(o.to); o.onEnd?.(); return; }
    o.onStep(o.to + x);
    frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
  return () => cancelAnimationFrame(frame);
}
/** Where a flick would come to rest, in pixels from where it was let go. */
export const project = (velocity: number, rate = 0.99) => ((velocity / 1000) * rate) / (1 - rate);
export const rubber = (over: number, size: number) => (over * size * 0.55) / (size + 0.55 * Math.abs(over));
