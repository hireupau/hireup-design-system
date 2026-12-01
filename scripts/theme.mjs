#!/usr/bin/env node
/*
 * Theme engine: src/theme/theme.json (a few design choices + hand-tuned
 * overrides) → src/tokens/tokens.css.
 *
 * Invariant: tokens.css == derive(choices) + overrides, for every derived
 * token. `capture` restores it after someone edits tokens.css directly;
 * `generate` restores it after the choices change.
 *
 * Commands
 *   generate                 Write derived tokens (+ overrides) into tokens.css.
 *   capture                  Record tokens.css values that differ from the
 *                            derived ones as overrides in theme.json.
 *   choices <file.json>      Merge new choices (e.g. read from the design file's Theme
 *                            frame), then list overrides the change touches.
 *                            Add --drop name,name to discard those overrides,
 *                            or --keep to keep them all; either one generates.
 *   show                     Print the choices and overrides.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { derive, resolveTheme } from '../src/theme/derive.ts';
import { normalize, readCode, writeCode } from './tokens.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const THEME_PATH = join(ROOT, 'src/theme/theme.json');
const THEMES = ['light', 'dark'];

const readTheme = () => JSON.parse(readFileSync(THEME_PATH, 'utf8'));
const writeTheme = (t) => writeFileSync(THEME_PATH, JSON.stringify(t, null, 2) + '\n');
const same = (a, b) => normalize(a) === normalize(b);

function generate(theme = readTheme()) {
  const tokens = resolveTheme(theme);
  const code = readCode();
  const updates = [];
  for (const theme of THEMES) {
    for (const [name, value] of Object.entries(tokens[theme])) {
      if (!same(code[theme][name], value)) updates.push({ theme, name, value });
    }
  }
  if (updates.length) writeCode(updates);
  return updates;
}

function capture() {
  const theme = readTheme();
  const derived = derive(theme.choices);
  const code = readCode();
  const overrides = {};
  for (const name of Object.keys(derived.light)) {
    const lightDiff = !same(code.light[name], derived.light[name]);
    const darkDiff = !same(code.dark[name], derived.dark[name]);
    if (!lightDiff && !darkDiff) continue;
    overrides[name] = { light: code.light[name] };
    if (darkDiff && !(derived.light[name] === derived.dark[name] && same(code.dark[name], code.light[name]))) {
      overrides[name].dark = code.dark[name];
    }
  }
  const before = Object.keys(theme.overrides ?? {});
  theme.overrides = overrides;
  writeTheme(theme);
  const after = Object.keys(overrides);
  return { added: after.filter((n) => !before.includes(n)), removed: before.filter((n) => !after.includes(n)), total: after.length };
}

/** Overrides whose underlying derived value moves when the choices change. */
function touchedOverrides(oldChoices, newChoices, overrides) {
  const a = derive(oldChoices);
  const b = derive(newChoices);
  return Object.keys(overrides ?? {}).filter((n) => THEMES.some((t) => !same(a[t][n], b[t][n])));
}

const [cmd, ...args] = process.argv.slice(2);
try {
  if (cmd === 'generate') {
    const u = generate();
    console.log(u.length ? `Updated ${u.length} token value(s) in tokens.css.` : 'tokens.css already matches the theme.');
  } else if (cmd === 'capture') {
    const r = capture();
    console.log(`${r.total} override(s).` + (r.added.length ? ` New: ${r.added.join(', ')}.` : '') + (r.removed.length ? ` Dropped (back to derived): ${r.removed.join(', ')}.` : ''));
  } else if (cmd === 'choices') {
    const theme = readTheme();
    const incoming = JSON.parse(readFileSync(args[0], 'utf8'));
    const next = { ...theme.choices, ...incoming };
    if (typeof next.fontSize === 'string') next.fontSize = parseFloat(next.fontSize);
    if (typeof next.radius === 'string') next.radius = parseFloat(next.radius);
    const changed = Object.keys(next).filter((k) => !same(next[k], theme.choices[k]));
    if (!changed.length) {
      console.log('Choices unchanged.');
    } else {
      const touched = touchedOverrides(theme.choices, next, theme.overrides);
      console.log(`Changed: ${changed.map((k) => `${k} ${theme.choices[k]} → ${next[k]}`).join('; ')}`);
      const dropIdx = args.indexOf('--drop');
      if (touched.length && dropIdx === -1 && !args.includes('--keep')) {
        console.log(`Overrides affected by this change (ask the user: keep or drop): ${touched.join(', ')}`);
        console.log('Re-run with --keep or --drop <names>. Nothing written yet.');
        process.exitCode = 2;
      } else {
        const drop = dropIdx === -1 ? [] : (args[dropIdx + 1] ?? '').split(',').filter(Boolean);
        for (const n of drop) delete theme.overrides[n];
        theme.choices = next;
        writeTheme(theme);
        const u = generate(theme);
        console.log(`Saved choices${drop.length ? `, dropped ${drop.join(', ')}` : ''}; ${u.length} token value(s) updated in tokens.css.`);
      }
    }
  } else if (cmd === 'show') {
    const t = readTheme();
    console.log(JSON.stringify(t.choices, null, 2));
    console.log(`Overrides: ${Object.keys(t.overrides ?? {}).join(', ') || 'none'}`);
  } else {
    console.log('Usage: node scripts/theme.mjs <generate|capture|choices <file> [--keep|--drop a,b]|show>');
    process.exitCode = 1;
  }
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
}
