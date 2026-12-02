# The package is a plain per-file compile, and its CSS is assembled separately

The package's JavaScript and types come from `tsc` (TypeScript 7) compiling each source file to one `.js` and one `.d.ts` in `dist/`, with no bundler. No JavaScript imports CSS, in the source or the package: a separate script (`scripts/build-css.mjs`, on Lightning CSS) inlines the ordered CSS entry into one `styles.css`, and apps import it once. Each component module starts with `'use client'` and exports only its parts. A barrel with no directive builds the namespace (`export * as Dialog from …`), so `<Dialog.Root>` works in a Server Component, as in Base UI.

## Considered Options

- **tsdown (unbundle mode).** Rejected for now: still 0.x. On TypeScript 7.0 its types only build through `isolatedDeclarations`, and its CSS plugin reprocesses the CSS we want to assemble in order ourselves.
- **Vite library mode with preserved modules.** Rejected: directives survive only with `preserveModules` tuning, and its type plugin needs the TypeScript 6 API.
- **Components import their own CSS, as they did.** Rejected: every consumer's bundler would have to handle CSS from `node_modules` (Vitest and Node SSR choke on it), `sideEffects: false` would be impossible, and the order across files would be up to the app's bundler.

## Consequences

- Relative imports carry `.js` suffixes. The build config uses `module: nodenext`, so the compiler rejects an extensionless import.
- The docs, sticker sheet and Theme pages load the ordered CSS entry themselves, because importing `src/index.ts` no longer brings styles.
- `styles.css` holds only the skins `skin.css` enables at release time, so an unstyled system's package is bases only. There are no separate base or skin files to choose between.
- The claude.ai bundle reuses the same CSS script: its `bundle.css` is `styles.css` without the `ds.tokens` layer.
- The sticker-sheet state selectors (`.is-hover`, `.is-active`, `.is-focus`) are stripped from both outputs.
