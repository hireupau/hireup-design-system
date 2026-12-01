#!/usr/bin/env node
/*
 * Brings the template's latest work from `main` into the `demo` branch while
 * keeping the demo's System record (scripts/system-record.mjs):
 *
 *   1. merges origin/main (or --from <ref>) without committing
 *   2. puts back demo's System record files, whatever main did to them
 *   3. adds config keys main has that demo doesn't, with main's values
 *   4. reinstalls packages if the lockfile changed
 *   5. regenerates tokens.css from demo's theme.json and main's derive.ts
 *   6. runs typecheck, then commits the merge
 *
 *   npm run demo:update                    merge origin/main
 *   npm run demo:update -- --from main     merge another ref, e.g. a local branch
 *   npm run demo:update -- --continue      finish a merge already in progress,
 *                                          after resolving conflicts by hand
 *
 * Run it on `demo` with a clean working tree. It never pushes.
 * Afterwards run /sync code, so the design file and claude.ai get any changes.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SYSTEM_RECORD } from './system-record.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CONFIG = 'design-system.config.json';

const run = (cmd, args, opts = {}) => execFileSync(cmd, args, { cwd: ROOT, encoding: 'utf8', ...opts });
const git = (...args) => run('git', args).trim();
const tryGit = (...args) => {
  try {
    return { ok: true, out: git(...args) };
  } catch (err) {
    return { ok: false, out: `${err.stdout ?? ''}${err.stderr ?? ''}`.trim() };
  }
};
const fail = (message) => {
  console.error(message);
  process.exit(1);
};

const args = process.argv.slice(2);
const resuming = args.includes('--continue');
const fromIndex = args.indexOf('--from');
const from = fromIndex === -1 ? 'origin/main' : args[fromIndex + 1];
const merging = tryGit('rev-parse', '-q', '--verify', 'MERGE_HEAD').ok;

if (git('branch', '--show-current') !== 'demo') fail('Run this on the demo branch.');

if (resuming) {
  if (!merging) fail('No merge in progress. Run npm run demo:update without --continue.');
} else {
  if (merging) fail('A merge is already in progress. Finish it with npm run demo:update -- --continue, or git merge --abort.');
  if (git('status', '--porcelain')) fail('Commit or stash your changes first.');
  if (from.startsWith('origin/')) git('fetch', 'origin', from.slice('origin/'.length));
  console.log(`Merging ${from} into demo…`);
  const merge = tryGit('merge', '--no-commit', '--no-ff', from);
  if (!tryGit('rev-parse', '-q', '--verify', 'MERGE_HEAD').ok) {
    if (merge.ok) {
      console.log(`demo already has everything from ${from}.`);
      process.exit(0);
    }
    fail(merge.out);
  }
}

// 2. Put back demo's System record. Paths main added that demo never had go too.
const mainConfig = JSON.parse(git('show', `MERGE_HEAD:${CONFIG}`));
for (const path of SYSTEM_RECORD) {
  tryGit('rm', '-r', '-q', '--cached', '--ignore-unmatch', '--', path);
  run('rm', ['-rf', path]);
  if (git('ls-tree', '--name-only', 'HEAD', '--', path)) git('checkout', 'HEAD', '--', path);
}

// 3. New config keys from main.
function addMissing(target, source) {
  let added = [];
  for (const [key, value] of Object.entries(source)) {
    if (!(key in target)) {
      target[key] = value;
      added.push(key);
    } else if (value && typeof value === 'object' && !Array.isArray(value) && target[key] && typeof target[key] === 'object') {
      added = added.concat(addMissing(target[key], value).map((k) => `${key}.${k}`));
    }
  }
  return added;
}
const config = JSON.parse(readFileSync(join(ROOT, CONFIG), 'utf8'));
const added = addMissing(config, mainConfig);
if (added.length) {
  writeFileSync(join(ROOT, CONFIG), JSON.stringify(config, null, 2) + '\n');
  git('add', CONFIG);
  console.log(`Added config keys from main: ${added.join(', ')}`);
}

const conflicts = git('diff', '--name-only', '--diff-filter=U');
if (conflicts) {
  fail(`These files conflict:\n  ${conflicts.split('\n').join('\n  ')}\nResolve them, git add them, then run npm run demo:update -- --continue.`);
}

// 4. Packages.
if (tryGit('diff', '--quiet', 'HEAD', '--', 'package-lock.json').ok === false) {
  console.log('The lockfile changed; running npm install…');
  run('npm', ['install'], { stdio: 'inherit' });
}

// 5. Tokens, from demo's choices and overrides and main's derive.ts.
run('node', ['scripts/theme.mjs', 'generate'], { stdio: 'inherit' });
git('add', '--', 'src/tokens/tokens.css');

// 6. Typecheck, then commit.
try {
  run('npm', ['run', 'typecheck'], { stdio: 'inherit' });
} catch {
  fail('Typecheck failed. The merge is staged but not committed: fix it, then run npm run demo:update -- --continue.');
}
git('commit', '--no-edit', '--quiet');
console.log(`
Merged into demo with its System record kept. Nothing was pushed.
Next: check the look with npm run shots, then run /sync code in Claude Code so
the design file and claude.ai pick up any changes, and push demo.`);
