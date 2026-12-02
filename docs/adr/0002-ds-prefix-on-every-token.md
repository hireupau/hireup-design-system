# Every token carries a `--ds-` prefix

The system's CSS lands inside other people's apps, and its unprefixed token names (`--color-accent`, `--radius-md`, `--font-sans`, `--text-sm`, `--shadow-md`) are exactly Tailwind v4's theme namespaces and shadcn's. Loaded into such an app, they silently restyle its utilities, or get restyled by it, depending on load order. So every token takes a fixed `--ds-` prefix, matching the `ds-` class prefix, in every copy: code, Figma code syntax, the claude.ai tokens and the sync scripts. Paper, which has no light/dark modes, names both modes explicitly for tokens that differ between them (`--ds-light-color-accent`, `--ds-dark-color-accent`); other tokens keep the plain `--ds-` name.

## Considered Options

- **Keep the names and rely on load order.** Rejected: any app with its own `--color-accent` (every shadcn app) breaks one way or the other.
- **A per-system prefix (`--acme-`).** Rejected: it only helps two systems in one app, which isn't a case we support, and it would make every skin and script system-specific.

## Consequences

- Apps get clean class names through the generated Tailwind theme, which maps them onto the prefixed tokens (`--color-surface: var(--ds-color-surface)`).
- The rename runs on `main` after the branch split. `npm run demo:update` migrates the demo's override keys in `theme.json`, and the snapshot is rewritten by the migration, not by hand.
