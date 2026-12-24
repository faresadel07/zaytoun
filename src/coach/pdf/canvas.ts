/** Draws a recorded page on a canvas: the same glyphs in the same places as the file. */
import { A4, type Op } from './page';

const shapes = new WeakMap<object, Path2D>();

export function drawPage(canvas: HTMLCanvasElement, ops: Op[], pictures: Map<string, CanvasImageSource>, width: number) {
  const scale = width / A4.w;
  canvas.width = Math.round(width);
  canvas.height = Math.round(A4.h * scale);
  const c = canvas.getContext('2d');
  if (!c) return;
  c.fillStyle = '#ffffff';
  c.fillRect(0, 0, canvas.width, canvas.height);
  for (const op of ops) {
    c.setTransform(scale, 0, 0, scale, 0, 0);
    if (op.kind === 'rect') {
      if (op.fill) { c.fillStyle = op.fill; c.fillRect(op.x, op.y, op.w, op.h); }
      if (op.stroke) { c.strokeStyle = op.stroke; c.lineWidth = 0.7; c.strokeRect(op.x, op.y, op.w, op.h); }
    } else if (op.kind === 'image') {
      const picture = pictures.get(op.key);
      if (picture) c.drawImage(picture, op.x, op.y, op.w, op.h);
    } else {
      c.fillStyle = op.color;
      for (const q of op.glyphs) {
        let shape = shapes.get(q.glyph);
        if (!shape) { shape = new Path2D(q.glyph.path.toSVG()); shapes.set(q.glyph, shape); }
        // Font outlines point up, the canvas points down.
        const k = (op.size / (q.glyph as unknown as { _font: { unitsPerEm: number } })._font.unitsPerEm) * scale;
        c.setTransform(k, 0, 0, -k, (op.x + q.x) * scale, (op.y - q.y) * scale);
        c.fill(shape);
      }
    }
  }
}
