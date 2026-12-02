#!/usr/bin/env node
/*
 * Which visual skins load. Components always load their structural
 * Name.base.css; src/styles/skin.css lists the skins layered on top.
 *
 *   styled        every skin: global.css + src/components/<Name>.css
 *   unstyled      no skins: components show the structural base only
 *                 (browser system colors, no tokens, no brand)
 *   add <Name>    turn on one skin (a component name, or "global")
 *   status        list which skins are on
 *
 * `styled` and `unstyled` also set "styling" in design-system.config.json.
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readConfig, writeConfig } from './config.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SKIN = join(ROOT, 'src/styles/skin.css');
const COMPONENTS = join(ROOT, 'src/components');

const HEADER = `/*
 * Skins: the visual layer, loaded after every component's structural base.
 * Managed by scripts/styling.mjs; edit with \`npm run styling -- …\`.
 * A component listed here has its design in code; one that isn't shows the
 * unstyled base.
 */
`;

const allSkins = () =>
  readdirSync(COMPONENTS)
    .filter((f) => /^[A-Z]\w*\.css$/.test(f))
    .map((f) => f.replace('.css', ''))
    .sort();

function current() {
  if (!existsSync(SKIN)) return [];
  return [...readFileSync(SKIN, 'utf8').matchAll(/@import '(?:\.\.\/components\/(\w+)|\.\/(global))\.css';/g)].map((m) => m[1] ?? m[2]);
}

function write(skins) {
  const ordered = [...new Set(skins)].sort((a, b) => (a === 'global' ? -1 : b === 'global' ? 1 : a.localeCompare(b)));
  const lines = ordered.map((s) => (s === 'global' ? "@import './global.css';" : `@import '../components/${s}.css';`));
  writeFileSync(SKIN, HEADER + (lines.length ? '\n' + lines.join('\n') + '\n' : '\n/* Unstyled: no skins yet. */\n'));
  return ordered;
}

function setStyling(value) {
  const config = readConfig();
  config.styling = value;
  writeConfig(config);
}

const [cmd, name] = process.argv.slice(2);
if (cmd === 'styled') {
  write(['global', ...allSkins()]);
  setStyling('styled');
  console.log('Styled: every skin is on.');
} else if (cmd === 'unstyled') {
  write([]);
  setStyling('unstyled');
  console.log('Unstyled: no skins. Components show their structural base.');
} else if (cmd === 'add' && name) {
  if (name !== 'global' && !allSkins().includes(name)) {
    console.error(`No src/components/${name}.css. Write the skin first.`);
    process.exitCode = 1;
  } else {
    const on = write([...current(), name]);
    console.log(`Skins on: ${on.join(', ')}`);
  }
} else if (cmd === 'status') {
  const on = current();
  const off = ['global', ...allSkins()].filter((s) => !on.includes(s));
  console.log(`On: ${on.join(', ') || 'none'}\nOff: ${off.join(', ') || 'none'}`);
} else {
  console.log('Usage: node scripts/styling.mjs <styled|unstyled|add <Name>|status>');
  process.exitCode = 1;
}
