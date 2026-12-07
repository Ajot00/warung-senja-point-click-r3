// Sate Senja 3D — screenshot runner: serves game/ on :8080, loads each
// ?shot= staging in Playwright Chromium, waits for window.__shotReady,
// and saves a 1280x720 JPEG (quality 82) into screenshots/.
// Usage: node tools/shots.mjs   (expects `node serve.ts` already running,
// or start it with SERVE=1)

import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdir, stat } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('/home/hatch/workspace/makefun/best-gardening-game-20261201-2200/node_modules/playwright-core');

const ROOT = new URL('..', import.meta.url).pathname;
const SHOTS = [
  ['cover', '01-cover.jpg'],
  ['grill', '02-grill.jpg'],
  ['monkey', '03-monkey.jpg'],
  ['win', '04-win.jpg'],
];

const EXE = join(homedir(), '.cache/ms-playwright/chromium-1255/chrome-linux64/chrome');

let server = null;
if (process.env.SERVE === '1') {
  server = spawn('node', ['serve.ts'], { cwd: ROOT, stdio: 'inherit' });
  await new Promise((r) => setTimeout(r, 1500));
}

const browser = await chromium.launch({
  executablePath: EXE,
  args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
try {
  await mkdir(join(ROOT, 'screenshots'), { recursive: true });
  for (const [shot, file] of SHOTS) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(`http://127.0.0.1:8080/?shot=${shot}`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 15000 });
    await page.screenshot({ path: join(ROOT, 'screenshots', file), type: 'jpeg', quality: 82 });
    const { size } = await stat(join(ROOT, 'screenshots', file));
    console.log(`${file}: ${size} bytes${size > 262144 ? '  OVER 256 KiB!' : ''}${errors.length ? `  console errors: ${errors.join(' | ')}` : ''}`);
    await page.close();
  }
} finally {
  await browser.close();
  if (server) server.kill();
}
console.log('done');
