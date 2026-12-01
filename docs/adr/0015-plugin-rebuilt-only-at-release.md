# The plugin is rebuilt only at release, and the package carries the component guides

One version number, `package.json`'s, names a release of the package and the plugin together. `plugin/` is regenerated only by the Changesets version step, so it changes in the Version Packages PR and nowhere else; `/sync` only checks that it still builds. The package also ships the rendered component guides and `tokens.md` in `dist/guides/`, and the plugin's `use` skill reads the installed copy before its own.

This reverses part of [#23](https://github.com/Future-Friendly-Studio/base-design-system/issues/23), where every `/sync` rebuilt `plugin/`.

## Considered Options

- **Rebuild `plugin/` on every `/sync` (as #23 had it).** Rejected: Claude Code updates an installed plugin only when its version changes, while a fresh install takes the marketplace's latest commit. Between releases, new machines would get guidance for unreleased components under the old version number, and existing ones would not.
- **Leave `plugin.json`'s version unset, so updates track commits.** Rejected: the plugin would then describe the default branch, not the release an app installs.
- **Guidance only in the plugin.** Rejected: the plugin auto-updates to the latest release, but an app may stay on an older one. Guides inside the package always match the installed code.

## Consequences

- The default branch's `plugin/` always matches the latest release. Anyone who wants to stay on an older plugin pins the marketplace with `ref: v<version>`.
- The claude.ai Design System keeps following code on every `/sync code` and says which release it was built from, with "+ unreleased changes" when changesets are pending.
- The first release (1.0.0) has no Version Packages PR: `/setup` pass 2 sets the version and builds `plugin/` in the same commit.
