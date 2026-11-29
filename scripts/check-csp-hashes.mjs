// Read-only check, run after `npm run build`. It fails (exit code 1) if:
//   - a built page has an inline <script> (one without a src) whose hash is
//     not in the Content-Security-Policy in public/_headers
//   - public/_headers lists a script hash that no built page uses
// Run from the project folder with: node scripts/check-csp-hashes.mjs
// It only reads files. It never changes anything.

import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const distDir = 'dist/client';
const headersFile = 'public/_headers';

if (!existsSync(distDir)) {
  console.error(`No ${distDir} folder. Run "npm run build" first.`);
  process.exit(1);
}

function htmlFiles(dir) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...htmlFiles(path));
    else if (entry.name.endsWith('.html')) files.push(path);
  }
  return files;
}

// Inline scripts: <script ...>content</script> with no src attribute.
// JSON data blocks (type="application/json" and similar) don't run, so they
// need no hash.
const inline = new Map(); // hash -> first file that uses it
for (const file of htmlFiles(distDir)) {
  const html = readFileSync(file, 'utf8');
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attrs = m[1];
    if (/\bsrc\s*=/i.test(attrs)) continue;
    const type = attrs.match(/\btype\s*=\s*["']?([^"'\s>]+)/i)?.[1] ?? '';
    if (type && !/^(module|text\/javascript|application\/javascript)$/i.test(type)) continue;
    const hash = 'sha256-' + createHash('sha256').update(m[2]).digest('base64');
    if (!inline.has(hash)) inline.set(hash, file);
  }
}

const headers = readFileSync(headersFile, 'utf8');
const csp = headers.match(/^\s*Content-Security-Policy:\s*(.*)$/m)?.[1] ?? '';
const scriptSrc = csp.split(';').map((d) => d.trim()).find((d) => d.startsWith('script-src ')) ?? '';
const allowed = new Set([...scriptSrc.matchAll(/'(sha256-[^']+)'/g)].map((m) => m[1]));

let failed = false;
for (const [hash, file] of inline) {
  if (allowed.has(hash)) {
    console.log(`OK      ${hash}  (${file})`);
  } else {
    failed = true;
    console.log(`MISSING ${hash}  (${file})`);
  }
}
for (const hash of allowed) {
  if (!inline.has(hash)) {
    failed = true;
    console.log(`UNUSED  ${hash}  (in ${headersFile}, but no built page uses it)`);
  }
}

if (failed) {
  console.log('\nUpdate the script-src hashes in public/_headers to match the built pages.');
  process.exit(1);
}
console.log('\nEvery inline script is allowed by the Content-Security-Policy.');
