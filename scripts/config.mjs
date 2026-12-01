/*
 * design-system.config.json: what this system is called and where its
 * copies live. /setup writes it; /sync and the build scripts read it.
 *
 *   name, namespace    display name and the bundle's global (window.<namespace>)
 *   owner              who changes are attributed to on claude.ai
 *   designTool         "paper" or "figma"
 *   styling            "styled" (theme-driven skins) or "unstyled" (structure only
 *                      until each component is designed and implemented with /style)
 *   componentsFromDesign  components whose look comes from the design file
 *                      (implemented with /style); /sync never redraws them
 *   paper / figma      the design file (only the chosen tool's entry is used)
 *   claude.url         the claude.ai Design System artifact
 *   setup.stage        "new" → "theme" (Theme artboard made, waiting for the
 *                      designer) → "complete"
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const CONFIG_PATH = join(dirname(fileURLToPath(import.meta.url)), '../design-system.config.json');

export function readConfig() {
  return JSON.parse(readFileSync(CONFIG_PATH, 'utf8'));
}

export function writeConfig(config) {
  writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2) + '\n');
}

/** Set one dotted key, e.g. `node scripts/config.mjs set paper.fileId ABC`. */
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [cmd, key, ...rest] = process.argv.slice(2);
  const config = readConfig();
  if (cmd === 'get') {
    const value = key ? key.split('.').reduce((o, k) => o?.[k], config) : config;
    console.log(typeof value === 'string' ? value : JSON.stringify(value, null, 2));
  } else if (cmd === 'set' && key) {
    const raw = rest.join(' ');
    let value;
    try {
      value = JSON.parse(raw);
    } catch {
      value = raw;
    }
    const parts = key.split('.');
    let o = config;
    for (const k of parts.slice(0, -1)) o = o[k] ??= {};
    o[parts.at(-1)] = value;
    writeConfig(config);
    console.log(`${key} = ${JSON.stringify(value)}`);
  } else {
    console.log('Usage: node scripts/config.mjs get [key] | set <key> <value>');
    process.exitCode = 1;
  }
}
