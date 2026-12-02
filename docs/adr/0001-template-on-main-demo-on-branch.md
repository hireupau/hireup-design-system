# The template lives on `main`, Base Design System on `demo`

`main` is the template people start from, so its System record (config, Theme, tokens, skins, sync snapshot) stays blank. Base Design System, the demo, lives on a long-lived `demo` branch where only the System record differs. Merges go one way, `main` into `demo` through `npm run demo:update`, which keeps the demo's System record and regenerates its tokens. `demo` is never merged into `main`, and a CI check fails if `main`'s System record isn't blank.

## Considered Options

- **Git `merge=ours` attributes on the System record files.** Rejected: they need a merge driver configured in every clone, so they fail silently.
- **Running `reset` on `main` in CI.** Rejected: it hides demo values that leaked in instead of catching them.

## Consequences

- The commit that reset `main` to blank reaches `demo` through the same merge as every later update, which puts back demo's System record. A `git merge -s ours` was planned for this, but it would also have marked the rest of the split (README, checks, scripts) as merged without applying it.
- A fix found while working on the demo is made on `main` and merged across, never committed on `demo`.
