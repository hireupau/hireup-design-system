#!/usr/bin/env node
/*
 * Assembles a complete claude.ai Design System from this repo, ready to
 * publish to a new artifact (used by /setup):
 *
 *   node scripts/claude-ds.mjs build [--out .sync/outgoing/claude] [--icons icons.json]
 *
 * Writes <out>/project/… :
 *   README.md, components/<Name>/{README.md,preview.html}, Cover, index.d.ts,
 *   assets/Icons/README.md, lib/react*.js   from templates/claude/project
 *   tokens.json                             template usage notes + values from tokens.css
 *   components/bundle.{js,css}              from scripts/build-ds-bundle.mjs
 *   design-system.json                      the index (title, namespace, libraries, icons)
 *
 * --icons takes a JSON map of uploaded icon records,
 *   { "check.svg": { "blob": "<id>", "size": 221 }, … }
 * from uploading templates/claude/assets/Icons/*.svg to the artifact first.
 * Without it the index has no Icons group.
 */
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readConfig } from './config.mjs';
import { readCode, writeClaude } from './tokens.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TEMPLATE = join(ROOT, 'templates/claude/project');
const ICONS = join(ROOT, 'templates/claude/assets/Icons');
const ICON_ORDER = ['check.svg', 'minus.svg', 'chevron-down.svg', 'chevron-up-down.svg', 'x.svg'];

const args = process.argv.slice(2);
const arg = (flag, fallback) => (args.includes(flag) ? args[args.indexOf(flag) + 1] : fallback);

function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

function build() {
  const config = readConfig();
  const out = join(ROOT, arg('--out', '.sync/outgoing/claude'));
  const project = join(out, 'project');
  rmSync(out, { recursive: true, force: true });
  mkdirSync(project, { recursive: true });

  // 1. Template files, with the system's name and namespace filled in.
  for (const file of walk(TEMPLATE)) {
    const rel = relative(TEMPLATE, file);
    const dest = join(project, rel);
    mkdirSync(dirname(dest), { recursive: true });
    if (/\.(md|html|ts)$/.test(file)) {
      writeFileSync(dest, readFileSync(file, 'utf8').replaceAll('{{name}}', config.name).replaceAll('{{namespace}}', config.namespace));
    } else if (rel !== 'tokens.json') {
      cpSync(file, dest);
    }
  }

  // 2. tokens.json: the template's families and usage notes, every value from code.
  const code = readCode();
  const updates = ['light', 'dark'].flatMap((theme) => Object.entries(code[theme]).map(([name, value]) => ({ theme, name, value })));
  const tokens = writeClaude(JSON.parse(readFileSync(join(TEMPLATE, 'tokens.json'), 'utf8')), updates, [], 'code');
  tokens.name = config.name;
  tokens.meta = {
    source: 'local',
    repo: remoteUrl() ?? config.name,
    paths: { tokens: ['src/tokens/tokens.css'], docs: ['CLAUDE.md'] },
    components: Object.fromEntries(
      readdirSync(join(ROOT, 'src/components'))
        .filter((f) => /^[A-Z].*\.tsx$/.test(f))
        .map((f) => [f.replace('.tsx', ''), `src/components/${f}`]),
    ),
    synced: new Date().toISOString().slice(0, 10),
  };
  writeFileSync(join(project, 'tokens.json'), JSON.stringify(tokens, null, 2) + '\n');

  // 3. The component bundle.
  execFileSync('node', [join(ROOT, 'scripts/build-ds-bundle.mjs')], { cwd: ROOT, stdio: 'pipe' });
  for (const f of ['bundle.js', 'bundle.css']) cpSync(join(ROOT, '.sync/outgoing/components', f), join(project, 'components', f));

  // 4. The index.
  const iconRecords = arg('--icons') ? JSON.parse(readFileSync(arg('--icons'), 'utf8')) : null;
  const now = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
  const index = {
    v: 3,
    layout: 'files',
    createdOnFiles: { v: 1, at: now },
    title: config.name,
    namespace: config.namespace,
    libraries: [
      { name: 'react', version: '19.3.1', global: 'React', file: 'components/lib/react.production.min.js' },
      { name: 'react-dom', version: '19.3.1', global: 'ReactDOM', file: 'components/lib/react-dom.production.min.js' },
    ],
    sections: {},
    groups: iconRecords ? ['Icons'] : [],
    assetGroups: iconRecords
      ? {
          Icons: {
            name: 'Icons',
            tile: 's',
            order: ICON_ORDER.filter((n) => iconRecords[n]),
            files: Object.fromEntries(
              ICON_ORDER.filter((n) => iconRecords[n]).map((n) => [
                n,
                { name: n, blob: iconRecords[n].blob, size: iconRecords[n].size ?? statSync(join(ICONS, n)).size, type: 'image/svg+xml' },
              ]),
            ),
          },
        }
      : {},
    blobs: {},
    docs: { readme: 'project/README.md', sections: [] },
    lastChange: { by: config.owner ?? 'Claude', at: now, via: 'Claude Code · /setup', note: 'Created from the repo.' },
  };
  writeFileSync(join(project, 'design-system.json'), JSON.stringify(index, null, 2) + '\n');
  if (!iconRecords) rmSync(join(project, 'assets'), { recursive: true, force: true });

  const files = walk(project).map((f) => relative(out, f)).sort();
  console.log(`Built ${files.length} files in ${relative(ROOT, out)}/:`);
  for (const f of files) console.log(`  ${f}`);
}

function remoteUrl() {
  try {
    return execFileSync('git', ['remote', 'get-url', 'origin'], { cwd: ROOT, stdio: 'pipe' }).toString().trim() || null;
  } catch {
    return null;
  }
}

if (args[0] === 'build') {
  build();
} else {
  console.log('Usage: node scripts/claude-ds.mjs build [--out <dir>] [--icons <records.json>]');
  process.exitCode = 1;
}
