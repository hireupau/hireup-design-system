# Modes follow the OS, switched by `color-scheme` and `light-dark()`

With no mode set, a page follows the viewer's OS setting. `[data-theme='dark']` / `[data-theme='light']`, or the `.dark` / `.light` classes Tailwind and shadcn use, force a mode on any element, so a subtree can differ from the page. `data-theme` is canonical because it's next-themes' default; the classes are aliases. The generated `tokens.css` declares each color token once as `light-dark(light, dark)` and the selectors only set `color-scheme`. `tokens.css` stays hand-editable: `tokens.mjs` splits `light-dark(a, b)` back into light and dark, so `theme.json`, the snapshot and the design files still hold separate values per mode.

## Considered Options

- **Separate light and dark blocks, emitted three times** (an OS media query, a forced-dark block and a forced-light block). Rejected: three copies of every dark value, and any alias token missing from one block resolves to the wrong mode.
- **A configurable dark selector.** Rejected: it would thread through the parser, the Tailwind variant and the claude.ai tokens for no real gain.
- **Light unless set.** Rejected: next-themes and the OS both default to the system setting.

## Consequences

- Alias tokens (`--ds-color-focus-ring: var(--ds-color-accent)`) need no redeclaring per mode, because `light-dark()` resolves where it's used.
- `light-dark()` needs browsers from 2024 on.
