// Makes every icon from public/favicon.svg. Run `npm run icons` after a change to it.
// Google Search doesn't read SVG icons, so the .ico and .png files matter.
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

const folder = join(import.meta.dirname, '..', 'public');
const background = '#11163a';
const png = (size) => sharp(join(folder, 'favicon.svg'), { density: 800 }).resize(size).png().toBuffer();

/** An .ico file: a 6-byte header, a 16-byte entry per picture, then the PNGs. */
function ico(pictures) {
  const header = Buffer.alloc(6 + 16 * pictures.length);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pictures.length, 4);
  let offset = header.length;
  pictures.forEach(({ size, data }, i) => {
    const entry = 6 + 16 * i;
    header.writeUInt8(size, entry);
    header.writeUInt8(size, entry + 1);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(data.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...pictures.map(({ data }) => data)]);
}

const save = (name, data) => writeFile(join(folder, name), data);
await save('favicon.ico', ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await png(size) })))));
await save('icon-192.png', await png(192));
await save('icon-512.png', await png(512));
// iOS rounds the corners itself and shows transparent ones as black.
await save('apple-touch-icon.png', await sharp(await png(180)).flatten({ background }).png().toBuffer());
// Android may crop this one to a circle, so the key stays inside the middle.
await save(
  'icon-maskable.png',
  await sharp({ create: { width: 512, height: 512, channels: 3, background } })
    .composite([{ input: await png(360) }])
    .png()
    .toBuffer(),
);
