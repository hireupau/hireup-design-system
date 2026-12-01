#!/usr/bin/env node
/*
 * The System record: the files that make this repo one particular design
 * system rather than the template. They are the only files that differ
 * between the `main` branch (blank template) and `demo` (Base Design System).
 * `npm run reset` blanks them; `npm run demo:update` keeps demo's copies when
 * it merges main.
 *
 *   check    fail if the System record isn't blank (`npm run check:blank`,
 *            run by CI on main)
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readConfig } from './config.mjs';
import { normalize, readCode } from './tokens.mjs';
import { resolveTheme } from '../src/theme/derive.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

/** Paths, relative to the repo root. A directory covers everything in it. */
export const SYSTEM_RECORD = [
  'design-system.config.json',
  'src/theme/theme.json',
  'src/tokens/tokens.css',
  'src/styles/skin.css',
  '.sync/snapshot.json',
  'shots',
];

/** design-system.config.json in a blank template, before /setup. */
export const BLANK_CONFIG = {
  name: 'My Design System',
  namespace: 'MyDS',
  owner: null,
  designTool: null,
  styling: 'styled',
  componentsFromDesign: [],
  paper: { fileId: null, url: null },
  figma: { fileKey: null, url: null },
  claude: { url: null },
  setup: { stage: 'new' },
};

/** src/theme/theme.json in a blank template: the default preset, no overrides. */
export function defaultTheme() {
  return {
    choices: JSON.parse(readFileSync(join(ROOT, 'src/theme/presets/default.json'), 'utf8')),
    overrides: {},
  };
}

/** Everything that keeps the System record from being blank; empty when it is. */
export function blankProblems() {
  const problems = [];

  const config = readConfig();
  for (const [key, value] of Object.entries(BLANK_CONFIG)) {
    if (!isDeepStrictEqual(config[key], value)) {
      problems.push(`design-system.config.json: ${key} is ${JSON.stringify(config[key])}, expected ${JSON.stringify(value)}`);
    }
  }

  const theme = JSON.parse(readFileSync(join(ROOT, 'src/theme/theme.json'), 'utf8'));
  const blank = defaultTheme();
  if (!isDeepStrictEqual(theme, blank)) {
    problems.push('src/theme/theme.json: not the default preset with no overrides');
  }

  const derived = resolveTheme(blank);
  const code = readCode();
  for (const mode of ['light', 'dark']) {
    const changed = Object.entries(derived[mode]).filter(([name, value]) => normalize(code[mode][name]) !== normalize(value));
    if (changed.length) {
      problems.push(`src/tokens/tokens.css: ${changed.length} ${mode} token(s) differ from the default theme (${changed.slice(0, 3).map(([n]) => n).join(', ')}…)`);
    }
  }

  const skins = readFileSync(join(ROOT, 'src/styles/skin.css'), 'utf8');
  const missing = readdirSync(join(ROOT, 'src/components'))
    .filter((f) => /^[A-Z]\w*\.css$/.test(f))
    .map((f) => `../components/${f}`)
    .concat('./global.css')
    .filter((path) => !skins.includes(`@import '${path}';`));
  if (missing.length) problems.push(`src/styles/skin.css: not every skin is on (missing ${missing.join(', ')})`);

  if (existsSync(join(ROOT, '.sync/snapshot.json'))) problems.push('.sync/snapshot.json: should not exist');

  return problems;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [cmd] = process.argv.slice(2);
  if (cmd === 'check') {
    const problems = blankProblems();
    if (problems.length) {
      console.error(`The System record isn't blank. On main it must be; run \`npm run reset\` or move this change to the demo branch.\n\n- ${problems.join('\n- ')}`);
      process.exitCode = 1;
    } else {
      console.log('The System record is blank.');
    }
  } else {
    console.log('Usage: node scripts/system-record.mjs check');
    process.exitCode = 1;
  }
}
