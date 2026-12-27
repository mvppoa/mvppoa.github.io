// Prints the built resume pages to public/*.pdf. Run it with `npm run resume-pdf`.
// Needs Chrome or Chromium: set CHROME to its path if it isn't found.
import { execFile } from 'node:child_process';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { preview } from 'astro';

// Not the sync version: the preview server runs in this same process.
const run = promisify(execFile);
const root = join(import.meta.dirname, '..');
const chrome =
  process.env.CHROME ??
  { win32: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' }[process.platform] ??
  'google-chrome';

const server = await preview({ root, logLevel: 'error' });
try {
  for (const [path, file] of [
    ['/resume/', 'marcelo-fachinelli-resume.pdf'],
    ['/pt/curriculo/', 'marcelo-fachinelli-curriculo.pdf'],
  ]) {
    await run(chrome, [
      '--headless',
      ...(process.getuid?.() === 0 ? ['--no-sandbox'] : []),
      '--no-pdf-header-footer',
      '--virtual-time-budget=5000',
      `--print-to-pdf=${join(root, 'public', file)}`,
      `http://localhost:${server.port}${path}`,
    ]);
  }
} finally {
  await server.stop();
}
