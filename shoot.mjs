// Screenshot the national-statistics-site with Playwright.
// Serves app/ on a local port, captures 4 JPEGs into screenshots/.
// Run: NODE_PATH=~/workspace/makefun/shot-tool/node_modules node shoot.mjs
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('/home/hatch/workspace/makefun/shot-tool/node_modules/playwright/index.js');
import { createServer } from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('./app', import.meta.url)));
const shotsDir = resolve(fileURLToPath(new URL('./screenshots', import.meta.url)));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };

const server = createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  let path = decodeURIComponent(url.pathname);
  if (path.endsWith('/')) path += 'index.html';
  const file = resolve(join(root, normalize(path)));
  if (file !== root && !file.startsWith(root + sep)) { res.writeHead(403).end(); return; }
  try {
    const st = statSync(file);
    if (!st.isFile()) throw new Error();
    res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream', 'content-length': st.size });
    createReadStream(file).pipe(res);
  } catch { res.writeHead(404).end(); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const base = `http://127.0.0.1:${port}`;

const browser = await chromium.launch();
async function shot(name, route, width, height) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(base + route, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__shotReady === true, { timeout: 10000 });
  await page.waitForTimeout(400);
  await page.screenshot({ path: join(shotsDir, name), type: 'jpeg', quality: 82 });
  console.log('shot', name, width + 'x' + height);
  await page.close();
}
await shot('1-beranda.jpg', '#/', 1280, 720);
await shot('2-ekonomi.jpg', '#/ekonomi', 1280, 720);
await shot('3-provinsi.jpg', '#/provinsi', 1280, 720);
await shot('4-hp.jpg', '#/', 390, 844);
await browser.close();
server.close();
console.log('done');
