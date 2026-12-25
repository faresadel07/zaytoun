/**
 * Draw every app icon from the Zaytoun olive (same shapes as src/components/Mark.tsx).
 * Run with `node scripts/generate-icons.mjs` after changing the mark.
 */
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const PUBLIC = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'public');

/** `fill` is the part of the square the olive takes, in height. */
const icon = (size, fill) => {
  const scale = (size * fill) / 92;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
  <rect width="100%" height="100%" fill="#13110F"/>
  <g transform="translate(${size / 2} ${size / 2}) scale(${scale}) translate(-54 -50)">
    <path fill="#fff" d="M54 34C55 16 68 5 92 4C92 20 78 33 54 34ZM52 34C38 32 24 24 18 9C35 7 49 15 52 34Z"/>
    <ellipse cx="50" cy="66" rx="22.5" ry="30" transform="rotate(24 50 66)" fill="#A9C08F"/>
    <ellipse cx="41.5" cy="84" rx="8" ry="5.4" transform="rotate(24 41.5 84)" fill="#D87760"/>
  </g></svg>`;
};

// Android may cut the maskable icon to a circle, so its olive is smaller.
const icons = [
  ['favicon-32.png', 32, 0.88], ['apple-touch-icon.png', 180, 0.66], ['icon-192.png', 192, 0.7],
  ['icon-512.png', 512, 0.7], ['icon-maskable.png', 512, 0.54],
];
for (const [name, size, fill] of icons) {
  await sharp(Buffer.from(icon(size, fill))).png({ compressionLevel: 9 }).toFile(resolve(PUBLIC, name));
  console.log(name, size);
}
