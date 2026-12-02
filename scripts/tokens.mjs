#!/usr/bin/env node
/*
 * Token sync engine for code (src/tokens/tokens.css), the design tool
 * (Paper or Figma, per design-system.config.json) and the claude.ai Design
 * System (its project/tokens.json).
 *
 * Claude does the I/O with the design tool and claude.ai; this script does the
 * comparing and writing, so a sync behaves the same every time.
 *
 * Every side is reduced to one shape, a "model":
 *   { "light": { "color-accent": "#3b5bdb", … }, "dark": { … } }
 * Names drop the leading "--". Dark holds effective values (a token with
 * no dark override has its light value).
 *
 * .sync/snapshot.json is the model as of the last completed sync. A side
 * whose value differs from the snapshot has changed since then.
 *
 * Commands
 *   init                 Write the snapshot from tokens.css (first run only).
 *   status               Show which sides differ from the snapshot.
 *   plan --from <side>   Compare <side> (code | design | claude; paper and
 *                        figma are accepted as names for design) with the
 *                        snapshot and the other sides; write .sync/plan.json.
 *   apply                Write approved changes to tokens.css and to
 *                        .sync/outgoing/{design.json,claude-tokens.json}.
 *   commit               After every side is written, move the snapshot.
 *   check-code           Exit 1 (and list them) if tokens.css has unsynced
 *                        edits or component code changed; used by hooks.
 *
 * Inputs Claude saves before `plan` / `status`:
 *   .sync/incoming/design.json         model read from the design tool's tokens
 *   .sync/incoming/claude-tokens.json  project/tokens.json from claude.ai, verbatim
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CSS_PATH = join(ROOT, 'src/tokens/tokens.css');
const SYNC = join(ROOT, '.sync');
const SNAPSHOT = join(SYNC, 'snapshot.json');
const PLAN = join(SYNC, 'plan.json');
const IN_DESIGN = join(SYNC, 'incoming/design.json');
const IN_CLAUDE = join(SYNC, 'incoming/claude-tokens.json');
const OUT_DESIGN = join(SYNC, 'outgoing/design.json');
const OUT_CLAUDE = join(SYNC, 'outgoing/claude-tokens.json');

const THEMES = ['light', 'dark'];

/** Hash of the component code, so a code sync knows to rebuild the bundle. */
function componentsHash() {
  const hash = createHash('sha256');
  for (const dir of ['src/components', 'src/styles', 'src/lib']) {
    for (const f of readdirSync(join(ROOT, dir)).sort()) hash.update(f).update(readFileSync(join(ROOT, dir, f)));
  }
  return hash.digest('hex').slice(0, 16);
}
const SIDES = ['code', 'design', 'claude'];
/** The design side goes by the tool's name too. */
const sideName = (s) => (s === 'paper' || s === 'figma' ? 'design' : s);

/* ── Values ─────────────────────────────────────────────────────────── */

function rgbToCanonical(inner) {
  const parts = inner.replace(/\//, ' ').replace(/,/g, ' ').trim().split(/\s+/);
  const [r, g, b] = parts.slice(0, 3).map(Number);
  let a = parts[3] === undefined ? 1 : parts[3].endsWith('%') ? parseFloat(parts[3]) / 100 : Number(parts[3]);
  if (a === 1) return '#' + [r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('');
  return `rgba(${r},${g},${b},${+a.toFixed(3)})`;
}

/** Canonical form for comparison only; never written anywhere. */
export function normalize(value) {
  if (value == null) return value;
  let v = String(value).trim().replace(/\s+/g, ' ').replace(/"/g, "'").toLowerCase();
  v = v.replace(/var\(--([a-z0-9-]+)\)/g, '{$1}');
  v = v.replace(/rgba?\(([^()]*)\)/g, (_, inner) => rgbToCanonical(inner));
  v = v.replace(/#([0-9a-f]{3,8})\b/g, (_, hex) => {
    if (hex.length === 3 || hex.length === 4) hex = [...hex].map((c) => c + c).join('');
    if (hex.length === 8 && hex.endsWith('ff')) hex = hex.slice(0, 6);
    return '#' + hex;
  });
  v = v.replace(/(-?\d*\.?\d+)rem\b/g, (_, n) => `${+(parseFloat(n) * 16).toFixed(3)}px`);
  v = v.replace(/\b0px\b/g, '0').replace(/, /g, ',');
  return v;
}

/** Follow {alias} references inside one model so "{color-accent}" equals its hex. */
function resolve(model, theme, name, depth = 0) {
  const v = model[theme]?.[name];
  if (v == null || depth > 5) return v;
  const m = normalize(v).match(/^\{([a-z0-9-]+)\}$/);
  return m ? resolve(model, theme, m[1], depth + 1) : v;
}

function same(a, b) {
  return normalize(a) === normalize(b);
}

/** Write `value` in the style of `previous` (keeps rem when the code used rem). */
function inStyleOf(previous, value) {
  const px = String(value).trim().match(/^(-?\d*\.?\d+)px$/);
  if (px && previous && /rem$/.test(String(previous).trim())) return `${+(parseFloat(px[1]) / 16).toFixed(4)}rem`;
  const alias = String(value).trim().match(/^\{([a-z0-9-]+)\}$/);
  if (alias) return `var(--${alias[1]})`;
  return value;
}

/* ── Code side: tokens.css ──────────────────────────────────────────── */

const BLOCKS = { light: /:root\s*\{/, dark: /:root\[data-theme='dark'\]\s*\{/ };

function blockRange(css, theme) {
  const m = BLOCKS[theme].exec(css);
  if (!m) throw new Error(`tokens.css has no ${theme} block`);
  const start = m.index + m[0].length;
  return [start, css.indexOf('}', start)];
}

function readDecls(css, theme) {
  const [s, e] = blockRange(css, theme);
  const out = {};
  for (const m of css.slice(s, e).matchAll(/--([a-z0-9-]+)\s*:\s*([^;]+);/g)) out[m[1]] = m[2].trim();
  return out;
}

export function readCode(css = readFileSync(CSS_PATH, 'utf8')) {
  const light = readDecls(css, 'light');
  const darkOverrides = readDecls(css, 'dark');
  return { light, dark: { ...light, ...darkOverrides } };
}

export function writeCode(updates) {
  let css = readFileSync(CSS_PATH, 'utf8');
  // Light first, so a dark value is compared with the light value it will sit beside.
  const ordered = [...updates].sort((a, b) => (a.theme === b.theme ? 0 : a.theme === 'light' ? -1 : 1));
  for (const { theme, name, value } of ordered) {
    const light = readDecls(css, 'light');
    const decls = readDecls(css, theme);
    if (theme === 'dark' && !(name in decls) && same(value, light[name])) continue;
    const [s, e] = blockRange(css, theme);
    let block = css.slice(s, e);
    const re = new RegExp(`(--${name}\\s*:\\s*)([^;]+)(;)([ \\t]*/\\*[^*]*\\d+px[^*]*\\*/)?`);
    if (re.test(block)) {
      block = block.replace(re, (_, pre, old, semi) => `${pre}${inStyleOf(old, value)}${semi}`);
    } else if (value != null) {
      const prev = theme === 'dark' ? light[name] : undefined;
      block = block.replace(/\n(\s*)color-scheme:/, `\n$1--${name}: ${inStyleOf(prev, value)};\n$1color-scheme:`);
    }
    css = css.slice(0, s) + block + css.slice(e);
  }
  writeFileSync(CSS_PATH, css);
}

function removeFromCode(names) {
  let css = readFileSync(CSS_PATH, 'utf8');
  for (const name of names) css = css.replace(new RegExp(`\\n[ \\t]*--${name}\\s*:[^;]+;[^\\n]*`, 'g'), '');
  writeFileSync(CSS_PATH, css);
}

/* ── claude.ai side: Design System tokens.json ──────────────────────── */

const FONT_FAMILY = { 'font-sans': 'sans', 'font-heading': 'heading', 'font-mono': 'mono' };
const SKIP_FAMILIES = new Set(['name', 'version', 'type', 'meta']);

function dsFamilies(ds) {
  return Object.entries(ds).filter(([k, v]) => !SKIP_FAMILIES.has(k) && Array.isArray(v?.tokens));
}

export function readClaude(ds) {
  const model = { light: {}, dark: {} };
  for (const [, fam] of dsFamilies(ds)) {
    for (const t of fam.tokens) {
      const light = typeof t.value === 'object' ? t.value.light : t.value;
      const dark = typeof t.value === 'object' ? (t.value.dark ?? t.value.light) : t.value;
      model.light[t.name] = light;
      model.dark[t.name] = dark;
    }
  }
  for (const [token, key] of Object.entries(FONT_FAMILY)) {
    const v = ds.type?.families?.[key];
    if (v != null) model.light[token] = model.dark[token] = v;
  }
  return model;
}

const FAMILY_FOR = [
  [/^color-/, 'color'],
  [/^space-/, 'spacing'],
  [/^radius-/, 'radius'],
  [/^shadow-/, 'shadow'],
  [/^text-/, 'fontSize'],
  [/^leading-/, 'lineHeight'],
  [/^weight-/, 'fontWeight'],
  [/^z-/, 'zIndex'],
  [/^(control-|border-|focus-ring-)/, 'control'],
];

function dsValue(value) {
  const alias = normalize(value).match(/^\{([a-z0-9-]+)\}$/);
  return alias ? `{${alias[1]}}` : value;
}

export function writeClaude(ds, updates, removals, sourceNote) {
  for (const { theme, name, value } of updates) {
    if (FONT_FAMILY[name]) {
      if (theme === 'light') (ds.type ??= {}).families[FONT_FAMILY[name]] = value;
      continue;
    }
    let token;
    for (const [, fam] of dsFamilies(ds)) token ??= fam.tokens.find((t) => t.name === name);
    if (!token) {
      // Tokens with no Design System family (motion) stay out of it.
      const famKey = FAMILY_FOR.find(([re]) => re.test(name))?.[1];
      if (!famKey) continue;
      ds[famKey] ??= { tokens: [] };
      token = { name, value: dsValue(value), usage: 'Added by sync; describe where it is used.' };
      ds[famKey].tokens.push(token);
    }
    const v = dsValue(value);
    if (typeof token.value === 'object' && token.value !== null) token.value[theme] = v;
    else if (theme === 'light') token.value = v;
    else if (!same(v, token.value)) token.value = { light: token.value, dark: v };
  }
  for (const name of removals) {
    for (const [, fam] of dsFamilies(ds)) fam.tokens = fam.tokens.filter((t) => t.name !== name);
  }
  refreshTypeStyles(ds);
  ds.meta = { ...(ds.meta ?? {}), source: 'local', synced: new Date().toISOString().slice(0, 10), lastSyncFrom: sourceNote };
  return ds;
}

/** Text styles name their tokens in `usage` ("text-lg, leading-tight, weight-semibold"); keep them in step. */
function refreshTypeStyles(ds) {
  const model = readClaude(ds);
  const toPx = (v) => (/rem$/.test(v) ? `${parseFloat(v) * 16}px` : v);
  for (const group of ds.type?.groups ?? []) {
    for (const style of group.styles ?? []) {
      const usage = style.usage ?? '';
      const size = usage.match(/\btext-(3xs|2xs|xs|sm|md|lg|xl|2xl|3xl)\b/);
      const lead = usage.match(/\bleading-[a-z]+\b/);
      const weight = usage.match(/\bweight-[a-z]+\b/);
      if (size && model.light[size[0]]) style.fontSize = toPx(model.light[size[0]]);
      if (lead && model.light[lead[0]]) style.lineHeight = Number(model.light[lead[0]]);
      if (weight && model.light[weight[0]]) style.fontWeight = Number(model.light[weight[0]]);
    }
  }
}

/* ── Plan / apply / commit ──────────────────────────────────────────── */

const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));
const writeJson = (p, v) => {
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, JSON.stringify(v, null, 2) + '\n');
};

function loadSides() {
  const sides = { code: readCode() };
  if (existsSync(IN_DESIGN)) sides.design = readJson(IN_DESIGN);
  if (existsSync(IN_CLAUDE)) sides.claude = readClaude(readJson(IN_CLAUDE));
  return sides;
}

function keys(model) {
  return THEMES.flatMap((theme) => Object.keys(model[theme] ?? {}).map((name) => ({ theme, name })));
}

function plan(fromArg) {
  const from = sideName(fromArg);
  if (!SIDES.includes(from)) throw new Error(`--from must be one of ${SIDES.join(', ')}`);
  if (!existsSync(SNAPSHOT)) throw new Error('No .sync/snapshot.json. Run `node scripts/tokens.mjs init` first.');
  const snap = readJson(SNAPSHOT);
  const sides = loadSides();
  const source = sides[from];
  if (!source) throw new Error(`No incoming data for "${from}". Save it to .sync/incoming/ first.`);
  const targets = SIDES.filter((s) => s !== from && sides[s]);

  const changes = [];
  const conflicts = [];
  const added = [];
  const pending = [];

  // A token with one value for both themes is handled once, as light.
  const unthemed = (model, name) => same(model.dark?.[name] ?? model.light?.[name], model.light?.[name]);
  const skipDark = (theme, name) => theme === 'dark' && unthemed(snap, name) && unthemed(source, name);

  for (const { theme, name } of keys(source)) {
    if (skipDark(theme, name)) continue;
    const base = snap[theme]?.[name];
    const src = source[theme][name];
    const srcResolved = resolve(source, theme, name);
    if (base === undefined) {
      if (!same(src, sides.code[theme]?.[name])) added.push({ theme, name, value: src });
      continue;
    }
    if (same(srcResolved, resolve(snap, theme, name))) continue;
    const entry = { theme, name, base, value: src, update: [] };
    const clash = {};
    for (const t of targets) {
      const tv = sides[t][theme]?.[name];
      if (tv === undefined) continue;
      const tvResolved = resolve(sides[t], theme, name);
      if (same(tvResolved, srcResolved)) continue;
      if (same(tvResolved, resolve(snap, theme, name))) entry.update.push(t);
      else clash[t] = tv;
    }
    if (Object.keys(clash).length) conflicts.push({ theme, name, base, values: { [from]: src, ...clash } });
    else if (entry.update.length) changes.push(entry);
  }

  // Edits waiting on other sides: reported, never overwritten by this sync.
  for (const t of targets) {
    for (const { theme, name } of keys(sides[t])) {
      if (theme === 'dark' && unthemed(snap, name) && unthemed(sides[t], name)) continue;
      const base = snap[theme]?.[name];
      if (base === undefined) continue;
      if (conflicts.some((c) => c.theme === theme && c.name === name)) continue;
      if (!same(resolve(sides[t], theme, name), resolve(snap, theme, name)) && same(resolve(source, theme, name), resolve(snap, theme, name))) {
        pending.push({ side: t, theme, name, base, value: sides[t][theme][name] });
      }
    }
  }

  const removed = from === 'code' ? [...new Set(Object.keys(snap.light).filter((n) => !(n in source.light)))] : [];

  const result = {
    from,
    createdAt: new Date().toISOString(),
    targets,
    changes,
    conflicts,
    added,
    removed,
    pending,
    componentsChanged: from === 'code' && snap.componentsHash !== componentsHash(),
    // Filled in by Claude after asking the user:
    resolutions: {}, // "theme:name" -> chosen value, for conflicts and approved additions
    approvedRemovals: [], // token names
  };
  writeJson(PLAN, result);
  return result;
}

function summarize(p) {
  const key = (c) => `${c.theme === 'dark' ? 'dark ' : ''}--${c.name}`;
  const lines = [`Sync from ${p.from} → ${p.targets.join(', ') || '(no other sides loaded)'}`];
  lines.push(`\n${p.changes.length} change(s) to push:`);
  for (const c of p.changes) lines.push(`  ${key(c)}: ${c.base} → ${c.value}   [${c.update.join(', ')}]`);
  if (p.conflicts.length) {
    lines.push(`\n${p.conflicts.length} CONFLICT(S): changed on more than one side; ask the user:`);
    for (const c of p.conflicts) {
      lines.push(`  ${key(c)} (was ${c.base}): ` + Object.entries(c.values).map(([s, v]) => `${s}=${v}`).join('  '));
    }
  }
  if (p.added.length) {
    lines.push(`\n${p.added.length} new token(s) in ${p.from}; need approval:`);
    for (const a of p.added) lines.push(`  ${key(a)}: ${a.value}`);
  }
  if (p.removed.length) lines.push(`\n${p.removed.length} token(s) removed in code; need approval: ${p.removed.join(', ')}`);
  if (p.pending.length) {
    lines.push(`\n${p.pending.length} unsynced edit(s) on other sides (left alone; sync those sides next):`);
    for (const x of p.pending) lines.push(`  ${x.side}: ${key(x)} ${x.base} → ${x.value}`);
  }
  if (p.componentsChanged) lines.push('\nComponent code changed since the last sync: rebuild and publish the bundle.');
  if (!p.changes.length && !p.conflicts.length && !p.added.length && !p.removed.length && !p.componentsChanged) lines.push('\nNothing to sync.');
  return lines.join('\n');
}

function apply() {
  const p = readJson(PLAN);
  const unresolved = p.conflicts.filter((c) => !(`${c.theme}:${c.name}` in p.resolutions));
  if (unresolved.length) throw new Error(`Resolve these conflicts in .sync/plan.json "resolutions" first: ${unresolved.map((c) => `${c.theme}:${c.name}`).join(', ')}`);

  const updates = [
    ...p.changes.map((c) => ({ theme: c.theme, name: c.name, value: c.value, to: c.update })),
    ...Object.entries(p.resolutions).map(([k, value]) => {
      const [theme, name] = k.split(':');
      return { theme, name, value, to: SIDES };
    }),
  ];
  const removals = p.approvedRemovals ?? [];
  rmSync(join(SYNC, 'outgoing'), { recursive: true, force: true });
  const forSide = (s) => updates.filter((u) => u.to.includes(s));

  const written = [];
  if (forSide('code').length || (removals.length && p.from !== 'code')) {
    writeCode(forSide('code'));
    if (p.from !== 'code') removeFromCode(removals);
    // Values that now differ from the theme's derived ones become overrides in theme.json.
    execFileSync('node', [join(ROOT, 'scripts/theme.mjs'), 'capture'], { cwd: ROOT, stdio: 'pipe' });
    written.push('src/tokens/tokens.css (+ overrides in src/theme/theme.json)');
  }
  if (existsSync(IN_CLAUDE) && (forSide('claude').length || removals.length)) {
    writeJson(OUT_CLAUDE, writeClaude(readJson(IN_CLAUDE), forSide('claude'), removals, p.from));
    written.push('.sync/outgoing/claude-tokens.json → publish as project/tokens.json');
  }
  // Code now holds every final value. The design tool may hold literal values,
  // so it also gets aliases of changed tokens (--color-focus-ring follows --color-accent).
  const code = readCode();
  const darkOverrides = readDecls(readFileSync(CSS_PATH, 'utf8'), 'dark');
  const changed = new Set(updates.map((u) => u.name));
  const designKeys = new Map();
  const addDesign = (theme, name) => designKeys.set(`${theme}:${name}`, { theme, name, value: resolve(code, theme, name) });
  for (const { theme, name } of forSide('design')) {
    addDesign(theme, name);
    // The design tool holds both themes, so an unthemed token is updated in dark too.
    if (theme === 'light' && !(name in darkOverrides)) addDesign('dark', name);
  }
  for (const theme of THEMES) {
    for (const [name, value] of Object.entries(code[theme])) {
      const alias = normalize(value).match(/^\{([a-z0-9-]+)\}$/);
      if (alias && changed.has(alias[1])) addDesign(theme, name);
    }
  }
  const designUpdates = [...designKeys.values()];
  if (designUpdates.length || removals.length) {
    writeJson(OUT_DESIGN, { updates: designUpdates, removals });
    written.push('.sync/outgoing/design.json → apply to the design tool');
  }
  p.applied = { updates, removals, at: new Date().toISOString() };
  writeJson(PLAN, p);
  return written;
}

function commit() {
  const p = readJson(PLAN);
  if (!p.applied) throw new Error('Run `apply` before `commit`.');
  const snap = readJson(SNAPSHOT);
  const darkOverrides = readDecls(readFileSync(CSS_PATH, 'utf8'), 'dark');
  for (const { theme, name, value } of p.applied.updates) {
    (snap[theme] ??= {})[name] = value;
    // A light change also moves the effective dark value when code has no dark override.
    if (theme === 'light' && !(name in darkOverrides)) snap.dark[name] = value;
  }
  for (const name of p.applied.removals) for (const t of THEMES) delete snap[t][name];
  if (p.componentsChanged) snap.componentsHash = componentsHash();
  snap.syncedAt = new Date().toISOString();
  snap.lastFrom = p.from;
  writeJson(SNAPSHOT, snap);
}

function status() {
  if (!existsSync(SNAPSHOT)) return 'No snapshot yet. Run `node scripts/tokens.mjs init`.';
  const snap = readJson(SNAPSHOT);
  const sides = loadSides();
  const lines = [`Last sync: ${snap.syncedAt ?? 'never'}${snap.lastFrom ? ` (from ${snap.lastFrom})` : ''}`];
  for (const s of SIDES) {
    if (!sides[s]) {
      lines.push(`${s}: not loaded`);
      continue;
    }
    const diffs = keys(sides[s]).filter(({ theme, name }) => snap[theme]?.[name] !== undefined && !same(resolve(sides[s], theme, name), resolve(snap, theme, name)));
    lines.push(`${s}: ${diffs.length ? `${diffs.length} unsynced change(s): ${diffs.map((d) => `${d.theme === 'dark' ? 'dark ' : ''}--${d.name}`).join(', ')}` : 'in sync'}`);
  }
  return lines.join('\n');
}

/* ── CLI ────────────────────────────────────────────────────────────── */

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const [cmd, ...args] = process.argv.slice(2);
  const arg = (flag) => args[args.indexOf(flag) + 1];
  try {
    if (cmd === 'init') {
      if (existsSync(SNAPSHOT) && !args.includes('--force')) throw new Error('Snapshot exists. Pass --force to reset it to tokens.css.');
      writeJson(SNAPSHOT, { ...readCode(), componentsHash: componentsHash(), syncedAt: new Date().toISOString(), lastFrom: 'code' });
      console.log('Snapshot written from tokens.css.');
    } else if (cmd === 'check-code') {
      if (!existsSync(SNAPSHOT)) process.exit(0);
      const snap = readJson(SNAPSHOT);
      const code = readCode();
      const diffs = keys(code).filter(({ theme, name }) => !same(resolve(code, theme, name), resolve(snap, theme, name)));
      const names = [...new Set(diffs.map((d) => `--${d.name}`))];
      const comps = snap.componentsHash !== componentsHash();
      if (names.length || comps) {
        console.log([names.length && `tokens: ${names.join(', ')}`, comps && 'component code'].filter(Boolean).join('; '));
        process.exitCode = 1;
      }
    } else if (cmd === 'status') {
      console.log(status());
    } else if (cmd === 'plan') {
      console.log(summarize(plan(arg('--from'))));
    } else if (cmd === 'apply') {
      const written = apply();
      console.log(written.length ? `Wrote:\n  ${written.join('\n  ')}` : 'Nothing to write.');
    } else if (cmd === 'commit') {
      commit();
      console.log('Snapshot updated.');
    } else {
      console.log('Usage: node scripts/tokens.mjs <init|status|plan --from code|design|paper|figma|claude|apply|commit|check-code>');
      process.exitCode = 1;
    }
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  }
}
