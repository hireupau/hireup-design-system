#!/usr/bin/env node
/*
 * Builds the component bundle for the claude.ai Design System:
 *   .sync/outgoing/components/bundle.js   one IIFE assigning window.<namespace>
 *   .sync/outgoing/components/bundle.css  component styles (no tokens)
 *
 * React, ReactDOM and the JSX runtime come from the host's copies
 * (window.React / window.ReactDOM) through scripts/shims, so they stay out
 * of the bundle. That lets it run on React 19 (the system page) and on
 * React 18 (a Design canvas).
 */
import { readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import react from '@vitejs/plugin-react';
import { readConfig } from './config.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, '.sync/outgoing/components');
const { name: NAME, namespace: NAMESPACE } = readConfig();
// Components that get a preview card (providers and hooks don't).
const CARDS = ['Button', 'Menu', 'Field', 'Input', 'Select', 'Checkbox', 'Radio', 'Switch', 'Dialog', 'Popover', 'Tooltip', 'Tabs', 'Accordion', 'Avatar', 'Toast'];

rmSync(OUT, { recursive: true, force: true });

await build({
  configFile: false,
  root: ROOT,
  logLevel: 'warn',
  plugins: [react()],
  define: { 'process.env.NODE_ENV': '"production"' },
  build: {
    outDir: OUT,
    emptyOutDir: true,
    minify: true,
    cssCodeSplit: false,
    lib: {
      entry: join(ROOT, 'scripts/ds-bundle-entry.ts'),
      name: NAMESPACE,
      formats: ['iife'],
      fileName: () => 'bundle.js',
      cssFileName: 'bundle',
    },
  },
  resolve: {
    // Not `external`: CommonJS dependencies would keep a bare require('react').
    alias: [
      { find: /^react$/, replacement: join(ROOT, 'scripts/shims/react.cjs') },
      { find: /^react-dom$/, replacement: join(ROOT, 'scripts/shims/react-dom.cjs') },
      // Without this the bundle inlines React 19's JSX runtime, whose elements the
      // React 18 on a Design canvas rejects (error #31).
      { find: /^react\/jsx(-dev)?-runtime$/, replacement: join(ROOT, 'scripts/shims/react-jsx-runtime.cjs') },
    ],
  },
});

const header = `/* @ds-bundle: ${JSON.stringify({ format: 4, namespace: NAMESPACE, components: CARDS.map((name) => ({ name })) })} */\n`;
const jsPath = join(OUT, 'bundle.js');
const js = readFileSync(jsPath, 'utf8');
if (js.includes('</script') || js.includes('<!--')) throw new Error('bundle.js contains </script or <!--, which the Design System refuses.');
// React 19's element tag: a JSX runtime got bundled instead of the shim, and the canvas's React 18 would reject it.
if (js.includes('react.transitional.element')) throw new Error('bundle.js contains React 19\'s JSX runtime (react.transitional.element); alias it to scripts/shims/react-jsx-runtime.cjs.');
writeFileSync(jsPath, header + js);

const cssFile = readdirSync(OUT).find((f) => f.endsWith('.css'));
const css = readFileSync(join(OUT, cssFile), 'utf8');
if (cssFile !== 'bundle.css') rmSync(join(OUT, cssFile));
// tokens.json has no motion family, so motion tokens ship with the styles.
const tokens = readFileSync(join(ROOT, 'src/tokens/tokens.css'), 'utf8');
const motion = [...tokens.matchAll(/^\s*(--(?:duration|ease)-[a-z0-9-]+\s*:[^;]+;)/gm)].map((m) => `  ${m[1]}`).join('\n');
writeFileSync(
  join(OUT, 'bundle.css'),
  `/*\n * ${NAME} — component styles.\n * Loaded after tokens.css, which declares every token in tokens.json.\n * Motion tokens live here because tokens.json has no motion family.\n */\n:root {\n${motion}\n  color-scheme: light;\n}\n[data-theme='dark'] {\n  color-scheme: dark;\n}\n\n${css}`,
);

console.log(`Built ${OUT}/bundle.js (${(header.length + js.length) / 1000 | 0} kB) and bundle.css`);
