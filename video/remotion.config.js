import fs from 'node:fs';
import path from 'node:path';
import { Config } from '@remotion/cli/config';

// Cloud sandboxes ship a headless Chrome under /opt/pw-browsers; use it when it is there.
// Everywhere else Remotion downloads its own browser the first time you render.
const findSandboxChrome = () => {
  const root = '/opt/pw-browsers';
  if (!fs.existsSync(root)) return null;
  for (const dir of fs.readdirSync(root).filter((d) => d.startsWith('chromium_headless_shell-')).sort().reverse()) {
    const exe = path.join(root, dir, 'chrome-headless-shell-linux64', 'chrome-headless-shell');
    if (fs.existsSync(exe)) return exe;
  }
  return null;
};
const chrome = findSandboxChrome();
if (chrome) Config.setBrowserExecutable(chrome);

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setCodec('h264');
// Standard video colours (BT.709), so the MoMo pink looks the same in every player.
Config.setColorSpace('bt709');
Config.setCrf(18);
Config.setOverwriteOutput(true);
