// Render single frames quickly, to check the film without rendering the whole video.
//   node scripts/frames.mjs 0 1680 15        every 15th frame of the range
//   node scripts/frames.mjs 480,600,945      just these frames
// Options: --scale=0.5 (default) --out=out/frames
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bundle } from '@remotion/bundler';
import { openBrowser, renderStill, selectComposition } from '@remotion/renderer';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => a.slice(2).split('=')));
const pos = args.filter((a) => !a.startsWith('--'));
let frames;
if (pos.length === 1) frames = pos[0].split(',').map(Number);
else {
  const [from, to, step = 15] = pos.map(Number);
  frames = [];
  for (let f = from; f < to; f += step) frames.push(f);
}
const scale = Number(opt.scale || 0.5);
const outDir = path.resolve(root, opt.out || 'out/frames');
fs.mkdirSync(outDir, { recursive: true });

const findChrome = () => {
  const base = '/opt/pw-browsers';
  if (!fs.existsSync(base)) return undefined;
  for (const dir of fs.readdirSync(base).filter((d) => d.startsWith('chromium_headless_shell-')).sort().reverse()) {
    const exe = path.join(base, dir, 'chrome-headless-shell-linux64', 'chrome-headless-shell');
    if (fs.existsSync(exe)) return exe;
  }
  return undefined;
};
const browserExecutable = findChrome();

const serveUrl = await bundle({ entryPoint: path.join(root, 'src/index.jsx'), publicDir: path.join(root, 'public') });
const inputProps = { audio: false };
const browser = await openBrowser('chrome', { browserExecutable });
const composition = await selectComposition({ serveUrl, id: 'Ad', inputProps, puppeteerInstance: browser, browserExecutable });
const queue = [...frames];
const worker = async () => {
  while (queue.length) {
    const frame = queue.shift();
    const output = path.join(outDir, `f${String(frame).padStart(4, '0')}.jpg`);
    await renderStill({ composition, serveUrl, output, frame, inputProps, scale, imageFormat: 'jpeg', jpegQuality: 88, puppeteerInstance: browser, browserExecutable, overwrite: true });
  }
};
await Promise.all(Array.from({ length: 4 }, worker));
await browser.close({ silent: true });
console.log(`${frames.length} frames → ${path.relative(root, outDir)}`);
