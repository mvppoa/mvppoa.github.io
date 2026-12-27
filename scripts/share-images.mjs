// Takes the picture that link previews show, public/og-<language>.jpg, from the first 3D scene.
// Run `npm run share-images` after a change to that scene, its title or the tagline.
// It needs Playwright, like scene-stills.mjs.
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { preview } from 'astro';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = join(import.meta.dirname, '..');

const server = await preview({ root, logLevel: 'error' });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  for (const [lang, path] of [['en', '/'], ['pt', '/pt/']]) {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
    await page.addInitScript(() => localStorage.setItem('scenes', '3d'));
    await page.goto(`http://localhost:${server.port}${path}`);
    await page.waitForFunction(() => document.querySelectorAll('.world.live').length === 3, null, { timeout: 120000, polling: 300 });
    await page.evaluate(() => {
      const [name, tagline] = document.title.split(' | ');
      const card = document.createElement('div');
      card.className = 'share-card';
      for (const [tag, text] of [['h2', document.querySelector('h1').textContent], ['p', name], ['p', tagline]])
        card.append(Object.assign(document.createElement(tag), { textContent: text }));
      document.body.append(card);
    });
    await page.addStyleTag({
      content: `
        .site-header { display: none !important }
        .slip, .intro, .labels, .rail, .version, .slow { visibility: hidden !important }
        .share-card { position: fixed; inset: 60px auto auto 60px; width: 500px; z-index: 99; color: #fff; font: 600 28px/1.45 var(--display) }
        .share-card h2 { font-size: 66px; line-height: 1.04; margin-bottom: 24px }
        .share-card p { white-space: nowrap }`,
    });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: join(root, 'public', `og-${lang}.jpg`), type: 'jpeg', quality: 86 });
    await page.close();
  }
} finally {
  await browser.close();
  await server.stop();
}
