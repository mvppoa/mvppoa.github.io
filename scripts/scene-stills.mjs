// Takes the still pictures of the home page scenes: public/scenes/<language>/<scene>-<chapter>.webp.
// The simple version shows them, and the 3D version uses them until a scene is ready.
// Run `npm run scene-stills` after a change to a scene. It needs Playwright, which is not a dependency
// of the site: npm install --no-save playwright && npx playwright install chromium
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';
import { preview } from 'astro';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = join(import.meta.dirname, '..');
// The subject stands right of the middle to leave room for text, so only that part is kept.
const view = { width: 1600, height: 900 };
const clip = { x: 610, y: 0, width: 990, height: 900 };

const server = await preview({ root, logLevel: 'error' });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  await Promise.all([['en', '/'], ['pt', '/pt/']].map(async ([lang, path]) => {
    const page = await browser.newPage({ viewport: view, reducedMotion: 'reduce' });
    await page.addInitScript(() => localStorage.setItem('scenes', '3d'));
    await page.goto(`http://localhost:${server.port}${path}`);
    await page.waitForFunction(() => document.querySelectorAll('.world.live').length === 3, null, { timeout: 120000, polling: 300 });
    await page.addStyleTag({ content: '.site-header, .slip, .intro, .labels, .rail, .version, .slow { visibility: hidden !important }' });
    const stills = await page.$$eval('.world section', (list) => list.map((el) => el.dataset.still));
    for (const [i, still] of stills.entries()) {
      await page.evaluate((n) => {
        const el = document.querySelectorAll('.world section')[n], all = [...el.parentElement.querySelectorAll('section')], k = all.indexOf(el);
        const top = el.getBoundingClientRect().top + scrollY, spare = el.offsetHeight - innerHeight;
        scrollTo({ top: top + (k === 0 ? 0 : k === all.length - 1 ? spare : spare / 2), behavior: 'instant' });
      }, i);
      await page.waitForTimeout(700);
      const png = await page.screenshot({ clip });
      const webp = await page.evaluate(async (data) => {
        const image = new Image();
        image.src = data;
        await image.decode();
        const canvas = Object.assign(document.createElement('canvas'), { width: 880, height: 800 });
        canvas.getContext('2d').drawImage(image, 0, 0, 880, 800);
        return canvas.toDataURL('image/webp', 0.78).split(',')[1];
      }, `data:image/png;base64,${png.toString('base64')}`);
      const file = join(root, 'public', still);
      await mkdir(dirname(file), { recursive: true });
      await writeFile(file, Buffer.from(webp, 'base64'));
    }
  }));
} finally {
  await browser.close();
  await server.stop();
}
