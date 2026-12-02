# The claude.ai Design System is read-only and fully generated

Every system publishes `"editing": "code"` in its claude.ai index, so the page is read-only and never generates anything. One builder (`claude-ds build`) writes the whole claude.ai project, including the files the page would otherwise generate: `tokens.css` (code's own file), `manifest.json`, the `api/` cards, and the README's `## Consuming this system` and `## Index` sections under the page's own headings. Every `/sync code` rebuilds and publishes the whole project, and sends `null` for paths the build no longer produces. `/sync claude` is retired, and claude.ai becomes a read-only copy.

The page generates those files only after a person saves an edit on it, and our file publishes then strip or stale them ([#21](https://github.com/Future-Friendly-Studio/base-design-system/issues/21)). With an editable page, a system synced from code never gets load instructions or a `tokens.css`, and its components can't be mounted on a Design canvas.

## Considered Options

- **Keep the page editable and pull its edits back with `/sync claude`.** Rejected: the generated files would go stale after every publish, and token edits would conflict with code across three copies.
- **Write our own README section under our own heading** (#21's suggestion). Rejected: consuming skills look for the page's headings, and if editing were ever switched back on, the page regenerating those sections would be correct anyway.
- **Publish only changed files.** Rejected: a system synced fifty times could drift from one built fresh.

## Consequences

- Token, guide and preview changes can only reach claude.ai through code (or the design file, then `/sync design`). The page shows the type's "synced from code" banner, which names `/design-sync`, not our `/sync`.
- Before every publish, the sync reads the index. If `editing` is missing (someone opted out on the page), it stops and asks before overwriting.
- `index.d.ts` must be generated from the library's types, with a named props type for every exported part, because the `api/` cards are built from it.
