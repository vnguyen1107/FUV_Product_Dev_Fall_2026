import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const edgePath = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const htmlPath = path.resolve('design-draft/visual-draft.html');
const fileUrl = pathToFileURL(htmlPath).href;
const userDataDir = path.resolve('C:/Users/HP/AppData/Local/Temp/edge-headless-draft');
fs.mkdirSync(userDataDir, { recursive: true });

const port = 9238;
const proc = spawn(edgePath, [
  '--headless=new',
  '--disable-gpu',
  '--hide-scrollbars',
  '--force-device-scale-factor=2',
  `--remote-debugging-port=${port}`,
  `--user-data-dir=${userDataDir}`,
  'about:blank'
], { stdio: 'ignore' });

async function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

async function main() {
  let targets = null;
  for (let i = 0; i < 30; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      targets = await res.json();
      if (targets.length) break;
    } catch {}
    await sleep(300);
  }
  const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

  let id = 1;
  const pending = new Map();
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
    }
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const cur = id++;
    pending.set(cur, { resolve, reject });
    ws.send(JSON.stringify({ id: cur, method, params }));
  });

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1540, height: 2400, deviceScaleFactor: 2, mobile: false });
  await send('Page.navigate', { url: fileUrl });
  await sleep(2200);

  for (const [sel, outName] of [['#board-1', 'board-01-dual-surface.png'], ['#board-2', 'board-02-mascot-states.png']]) {
    const { result } = await send('Runtime.evaluate', {
      expression: `(() => { const r = document.querySelector('${sel}').getBoundingClientRect(); return { x: r.x + window.scrollX, y: r.y + window.scrollY, width: r.width, height: r.height }; })()`,
      returnByValue: true,
    });
    const rect = result.value;
    const shot = await send('Page.captureScreenshot', {
      format: 'png',
      clip: { x: rect.x, y: rect.y, width: rect.width, height: rect.height, scale: 1 },
      captureBeyondViewport: true,
    });
    const outPath = path.resolve('design-draft', outName);
    fs.writeFileSync(outPath, Buffer.from(shot.data, 'base64'));
    console.log('Saved', outPath, rect);
  }
  ws.close();
  proc.kill();
}

main().catch((err) => { console.error(err); proc.kill(); process.exit(1); });
