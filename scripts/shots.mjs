#!/usr/bin/env node
/*
 * Screenshots of the sticker sheet in light and dark, compared with the
 * committed baseline in shots/. Use it to prove a change didn't alter the look.
 *
 *   npm run shots             take both shots and compare them with the baseline
 *   npm run shots -- update   take both shots and save them as the new baseline
 *
 * Each branch keeps its own baseline: on `main` it is the blank template's
 * look, on `demo` it is Base Design System's. `npm run demo:update` keeps
 * demo's copy when it merges main.
 *
 * Failed comparisons write current-*.png and diff-*.png next to the baseline
 * (gitignored). Font rendering differs between operating systems, so compare
 * against a baseline taken on the same kind of machine.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
import { createServer } from 'vite';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIR = join(ROOT, 'shots');
const THEMES = ['light', 'dark'];
const update = process.argv.includes('update');

const server = await createServer({ root: ROOT, logLevel: 'error', server: { port: 0 } });
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch();

let failed = 0;
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  mkdirSync(DIR, { recursive: true });
  for (const theme of THEMES) {
    await page.goto(`${url}sticker-sheet.html${theme === 'dark' ? '?theme=dark' : ''}`);
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => document.fonts.ready);
    const shot = await page.screenshot({ fullPage: true, animations: 'disabled', caret: 'hide' });
    const baseline = join(DIR, `${theme}.png`);
    rmSync(join(DIR, `current-${theme}.png`), { force: true });
    rmSync(join(DIR, `diff-${theme}.png`), { force: true });

    if (update) {
      writeFileSync(baseline, shot);
      console.log(`Saved ${relative(ROOT, baseline)}`);
      continue;
    }
    if (!existsSync(baseline)) {
      console.error(`${theme}: no baseline. Run npm run shots -- update to create it.`);
      failed++;
      continue;
    }
    const a = PNG.sync.read(readFileSync(baseline));
    const b = PNG.sync.read(shot);
    let message;
    if (a.width !== b.width || a.height !== b.height) {
      message = `size changed from ${a.width}×${a.height} to ${b.width}×${b.height}`;
    } else {
      const diff = new PNG({ width: a.width, height: a.height });
      const pixels = pixelmatch(a.data, b.data, diff.data, a.width, a.height, { threshold: 0.1 });
      if (pixels) {
        message = `${pixels} pixels differ`;
        writeFileSync(join(DIR, `diff-${theme}.png`), PNG.sync.write(diff));
      }
    }
    if (message) {
      writeFileSync(join(DIR, `current-${theme}.png`), shot);
      console.error(`${theme}: ${message}. See shots/current-${theme}.png${message.endsWith('differ') ? ` and shots/diff-${theme}.png` : ''}.`);
      failed++;
    } else {
      console.log(`${theme}: matches the baseline`);
    }
  }
} finally {
  await browser.close();
  await server.close();
}
if (failed) process.exitCode = 1;
