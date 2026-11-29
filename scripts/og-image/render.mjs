// Renders scripts/og-image/og-image.html to public/og-image.png
// (1200 x 630), the link-preview image used by every page.
//
// It needs a Chromium or Chrome browser and no npm packages. Run it from
// the project folder, in one of two ways:
//
//   With CHROMIUM_PATH set to the browser:
//     CHROMIUM_PATH=/usr/bin/chromium node scripts/og-image/render.mjs
//
//   Or with the path to a local Chrome as the first argument:
//     node scripts/og-image/render.mjs "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
//
// An optional second argument sets the output file (default:
// public/og-image.png). Edit og-image.html first if the logo or the
// wordmark has changed, then run this and commit the new PNG.

import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const chromePath = process.argv[2] || process.env.CHROMIUM_PATH;
if (!chromePath) {
  console.error('Set CHROMIUM_PATH, or pass the path to Chrome as the first argument.');
  process.exit(1);
}

const htmlUrl = pathToFileURL(resolve('scripts/og-image/og-image.html')).href;
const outFile = resolve(process.argv[3] || 'public/og-image.png');
const port = 9444;
const profileDir = mkdtempSync(join(tmpdir(), 'og-image-'));

const chrome = spawn(
  chromePath,
  [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--hide-scrollbars',
    '--no-first-run',
    '--disable-background-networking',
    '--disable-component-update',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profileDir}`,
    'about:blank',
  ],
  { stdio: 'ignore' },
);

try {
  // Wait for the browser to start listening.
  let targets;
  for (let i = 0; i < 50 && !targets; i++) {
    try {
      targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    } catch {
      await new Promise((r) => setTimeout(r, 200));
    }
  }
  if (!targets) throw new Error('Could not connect to the browser.');

  const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolveOpen) => (ws.onopen = resolveOpen));

  let nextId = 0;
  const waiting = new Map();
  ws.onmessage = (message) => {
    const data = JSON.parse(message.data);
    waiting.get(data.id)?.(data);
  };
  const send = (method, params = {}) =>
    new Promise((resolveSend) => {
      const id = ++nextId;
      waiting.set(id, resolveSend);
      ws.send(JSON.stringify({ id, method, params }));
    });

  await send('Emulation.setDeviceMetricsOverride', {
    width: 1200,
    height: 630,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await send('Page.enable');
  await send('Page.navigate', { url: htmlUrl });
  await new Promise((r) => setTimeout(r, 1000));
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(outFile, Buffer.from(shot.result.data, 'base64'));
  ws.close();
  console.log(`Wrote ${outFile}`);
} finally {
  // Wait for the browser to exit, so it has finished writing to its
  // temporary profile folder before that folder is removed.
  const exited = new Promise((r) => chrome.once('exit', r));
  chrome.kill();
  await exited;
  try {
    rmSync(profileDir, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
  } catch {
    // The image is already written. A leftover temporary folder is harmless,
    // and the system clears its temporary folder in time.
    console.warn(`Note: couldn't remove the temporary folder ${profileDir}.`);
  }
}
