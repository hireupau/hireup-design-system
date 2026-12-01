#!/usr/bin/env node
/*
 * Turns this repo back into a blank template, ready for /setup:
 *   - design-system.config.json: name and IDs cleared, stage "new"
 *   - src/theme/theme.json: default choices, no overrides; tokens.css regenerated
 *   - .sync/: removed (snapshot, plan, scratch)
 *
 * These are the System record (scripts/system-record.mjs). The shots/ baseline
 * is part of it too: retake it with `npm run shots -- update`.
 *
 * The design file and the claude.ai system are not touched; this only forgets them.
 * Asks for confirmation unless --yes is passed.
 */
import { execFileSync } from 'node:child_process';
import { rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import { readConfig, writeConfig } from './config.mjs';
import { BLANK_CONFIG, defaultTheme } from './system-record.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const config = readConfig();
if (!process.argv.includes('--yes')) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await rl.question(`Reset "${config.name}" to a blank template? This forgets its design file, claude.ai link, theme and sync history. [y/N] `);
  rl.close();
  if (!/^y(es)?$/i.test(answer.trim())) process.exit(0);
}

writeConfig(BLANK_CONFIG);
writeFileSync(join(ROOT, 'src/theme/theme.json'), JSON.stringify(defaultTheme(), null, 2) + '\n');
execFileSync('node', ['scripts/theme.mjs', 'generate'], { cwd: ROOT, stdio: 'inherit' });
execFileSync('node', ['scripts/styling.mjs', 'styled'], { cwd: ROOT, stdio: 'inherit' });
rmSync(join(ROOT, '.sync'), { recursive: true, force: true });
console.log('Reset done. Run /setup in Claude Code to create a new system.');
