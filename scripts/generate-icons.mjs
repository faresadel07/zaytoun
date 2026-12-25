/**
 * Draw every app icon from the Zaytoun olive (same shapes as src/components/Mark.tsx).
 * Run with `node scripts/generate-icons.mjs` after changing the mark.
 */
import { writeFileSync } from 'node:fs';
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
    <path fill="#6F8F55" d="M54 34C55 16 68 5 92 4C92 20 78 33 54 34ZM52 34C38 32 24 24 18 9C35 7 49 15 52 34Z"/>
    <ellipse cx="50" cy="66" rx="22.5" ry="30" transform="rotate(24 50 66)" fill="#A9C08F"/>
    <ellipse cx="41.5" cy="84" rx="8" ry="5.4" transform="rotate(24 41.5 84)" fill="#D87760"/>
  </g></svg>`;
};

const png = (size, fill) => sharp(Buffer.from(icon(size, fill))).png({ compressionLevel: 9 }).toBuffer();

// Browsers keep a tab icon by its address, so a new drawing needs new file names.
// apple-touch-icon.png and favicon.ico are the names browsers ask for by themselves.
// Android may cut the maskable icon to a circle, so its olive is smaller.
const icons = [
  ['olive-32.png', 32, 0.88], ['olive-180.png', 180, 0.66], ['apple-touch-icon.png', 180, 0.66],
  ['olive-192.png', 192, 0.7], ['olive-512.png', 512, 0.7], ['olive-maskable.png', 512, 0.54],
];
for (const [name, size, fill] of icons) {
  writeFileSync(resolve(PUBLIC, name), await png(size, fill));
  console.log(name, size);
}

/** An .ico file is a short table of sizes followed by the PNG files themselves. */
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map((size) => png(size, 0.88)));
const table = Buffer.alloc(6 + 16 * sizes.length);
table.writeUInt16LE(1, 2);
table.writeUInt16LE(sizes.length, 4);
let offset = table.length;
sizes.forEach((size, i) => {
  const at = 6 + 16 * i;
  table.writeUInt8(size, at);
  table.writeUInt8(size, at + 1);
  table.writeUInt16LE(1, at + 4);
  table.writeUInt16LE(32, at + 6);
  table.writeUInt32LE(images[i].length, at + 8);
  table.writeUInt32LE(offset, at + 12);
  offset += images[i].length;
});
writeFileSync(resolve(PUBLIC, 'favicon.ico'), Buffer.concat([table, ...images]));
console.log('favicon.ico', sizes.join(', '));
