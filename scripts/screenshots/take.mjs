// Re-takes the project screenshots listed in captures.mjs and saves them
// to src/assets/screenshots/. It is meant to run on the Mac, against the
// live sites (the sandbox can't reach them).
//
// Run from the project folder:
//   npm run screenshots                      all projects
//   npm run screenshots -- epiplot protoeln  only those project ids
//
// Browser: the Chromium at CHROMIUM_PATH if it is set, otherwise Chrome.

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { captures } from './captures.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const defaultOutDir = 'src/assets/screenshots';

const viewports = {
  desktop: { width: 1280, height: 800 },
  mobile: { width: 375, height: 667 },
};

function jpegSize(buf) {
  let i = 2;
  while (i < buf.length) {
    if (buf[i] !== 0xff) {
      i++;
      continue;
    }
    const marker = buf[i + 1];
    if (marker >= 0xc0 && marker <= 0xc3) {
      return `${buf.readUInt16BE(i + 7)} x ${buf.readUInt16BE(i + 5)}`;
    }
    i += 2 + buf.readUInt16BE(i + 2);
  }
  return 'unknown size';
}

async function runStep(page, step) {
  if (step.waitFor) await page.waitForSelector(step.waitFor, { timeout: 15000 });
  else if (step.click) await page.click(step.click, { timeout: 15000 });
  else if (step.fill) await page.fill(step.fill.selector, step.fill.value, { timeout: 15000 });
  else if (step.wait) await page.waitForTimeout(step.wait);
  else if (step.css) await page.addStyleTag({ content: step.css });
  else throw new Error(`Unknown step: ${JSON.stringify(step)}`);
}

async function capture(browser, entry) {
  const viewport = viewports[entry.viewport ?? 'desktop'];
  if (!viewport) throw new Error(`Unknown viewport "${entry.viewport}"`);
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 2,
    colorScheme: entry.scheme ?? 'light',
  });
  try {
    const page = await context.newPage();
    await page.goto(entry.url, { waitUntil: 'load', timeout: 30000 });
    for (const step of entry.steps ?? []) await runStep(page, step);
    // Let the network go quiet, fonts load and animations finish.
    await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    const buf = await page.screenshot({ type: 'jpeg', quality: 85, fullPage: false });
    const dir = join(root, entry.outDir ?? defaultOutDir);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, entry.file), buf);
    return jpegSize(buf);
  } finally {
    await context.close();
  }
}

const wanted = process.argv.slice(2);
const unknown = wanted.filter((id) => !(id in captures));
if (unknown.length) {
  console.error(`Unknown project id: ${unknown.join(', ')}`);
  console.error(`Known ids: ${Object.keys(captures).join(', ')}`);
  process.exit(1);
}
const ids = wanted.length ? wanted : Object.keys(captures);

const browser = await chromium.launch(
  process.env.CHROMIUM_PATH
    ? { executablePath: process.env.CHROMIUM_PATH }
    : { channel: 'chrome' },
);

const failures = [];
let done = 0;
for (const id of ids) {
  for (const entry of captures[id]) {
    try {
      const size = await capture(browser, entry);
      done++;
      console.log(`${entry.file}  ${size}`);
    } catch (err) {
      failures.push({ file: entry.file, url: entry.url, message: err.message.split('\n')[0] });
      console.log(`${entry.file}  FAILED`);
    }
  }
}
await browser.close();

console.log(`\n${done} saved, ${failures.length} failed.`);
for (const f of failures) console.log(`  ${f.file} (${f.url}): ${f.message}`);
process.exit(failures.length ? 1 : 0);
