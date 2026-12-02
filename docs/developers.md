# Developer guide

The technical side of the template: what's in the repo, how setup and sync work under the hood, and how to use the components in code. For the overview, start with the [README](../README.md). Claude's own working rules are in [`CLAUDE.md`](../CLAUDE.md).

## Requirements

- [Claude Code](https://claude.com/claude-code), signed in to claude.ai (setup creates the claude.ai Design System)
- Node.js 22 or later
- One design tool:
  - **Paper:** the [Paper](https://paper.design) desktop app with its MCP server turned on, added to Claude Code with:
    ```bash
    claude mcp add paper --transport http http://127.0.0.1:29979/mcp --scope user
    ```
    MCP servers load when a session starts, so restart Claude Code after adding it.
  - **Figma:** the Figma connector enabled in Claude, with a Full (editor) seat on the team where the file will live.

## Setting up a new system

1. **Use this template** on GitHub, create the repo and clone it.
2. Install dependencies:
   ```bash
   npm install
   ```
3. In Claude Code, run `/setup`. It asks for a name, the design tool, styled or unstyled, and a starting theme (default, wireframe, or a described brand).
4. Pass 1 creates the design file with only the Theme artboard and stops, with `setup.stage` set to `theme` in `design-system.config.json`.
5. The designer edits the Theme artboard, or uses the live editor at `/theme.html?edit` (with `npm run dev` running), whose Save button writes `src/theme/theme.json` through a dev-server endpoint.
6. Running `/setup` again starts pass 2. It reads the choices, regenerates tokens, builds the rest of the design file, creates the claude.ai Design System (`npm run claude-ds -- build`, then one publish), and sets the sync baseline (`npm run tokens -- init --force`). The stage becomes `complete`.

Setup is safe to rerun after a failure: `setup.stage` and the IDs in the config record what already exists.

## Branches

The repo holds two things: the blank template on `main`, and Base Design System, a finished system made from it, on `demo`. They share every file except the **System record**, the handful of files that say which system this is and how it looks:

| File | On `main` |
| --- | --- |
| `design-system.config.json` | "My Design System", no design file or claude.ai link, stage `new` |
| `src/theme/theme.json` | The default preset, no overrides |
| `src/tokens/tokens.css` | Derived from that theme |
| `src/styles/skin.css` | Every skin on |
| `.sync/snapshot.json` | Absent |
| `shots/` | The blank template's screenshots |

`scripts/system-record.mjs` lists these files, and `npm run reset` blanks them.

**Where work goes.** Template work (components, skills, scripts, docs) is done on `main` or a branch off it, through a pull request. `demo` only takes commits that change its System record: Theme edits, syncs and `/style` runs. A bug found on `demo` is fixed on `main` and merged across. `demo` is never merged into `main`. Template pull requests write no changesets.

**Keeping `main` blank.** CI on `main` runs `npm run check:blank`, which fails if the System record isn't blank: a config name, IDs or stage, a theme that isn't the default preset, tokens that don't match it, a skin turned off, or a sync snapshot. Run it locally before opening a pull request. If it fails, you probably committed demo or setup changes: run `npm run reset`, or move the change to `demo`.

**Updating the demo.** On `demo`, with a clean working tree:

```bash
npm run demo:update
```

It merges `origin/main`, puts back demo's System record, adds any config keys `main` introduced, runs `npm install` if the lockfile changed, regenerates `tokens.css` from demo's Theme, runs typecheck and commits the merge. It never pushes. Afterwards, check the look with `npm run shots`, run `/sync code` in Claude Code, and push. If the merge conflicts outside the System record, resolve the files, `git add` them and run `npm run demo:update -- --continue`. `--from <ref>` merges something other than `origin/main`.

The first update after the split has no `demo:update` script on `demo` yet. Start the merge by hand, then let the script finish it:

```bash
git merge --no-commit --no-ff origin/main
```

```bash
npm run demo:update -- --continue
```

**Screenshots.** `npm run shots` takes the sticker sheet in light and dark with Playwright and compares them with the baseline in `shots/`. A change that shouldn't alter the look must pass it, on `main` and, after `demo:update`, on `demo`. `npm run shots -- update` replaces the baseline when the look is meant to change. Font rendering differs between operating systems, so take and compare shots on the same kind of machine (the committed baseline is from macOS). The first run needs a browser: `npx playwright install chromium`.

**GitHub.** The repo is a template, so **Use this template** copies `main`, which is blank. `main` takes changes only through pull requests, with the blank check required. `demo` can't be force-pushed or deleted.

## How the pieces fit

### Three copies

| Side | Where | Read and written by |
| --- | --- | --- |
| `code` | `src/tokens/tokens.css`, `src/theme/theme.json`, `src/components/` | `scripts/tokens.mjs`, `scripts/theme.mjs` |
| `design` | The Paper or Figma file in `design-system.config.json` | Claude, following `docs/design-tools/paper.md` or `figma.md` |
| `claude` | The claude.ai Design System at `claude.url` | Claude, with the Artifact tool |

`/sync <side>` pushes changes from the named side to the other two. `scripts/tokens.mjs` reduces each side to the same shape (`{ light: {name: value}, dark: {…} }`) and compares them against `.sync/snapshot.json`, the values at the last sync. A side that differs from the snapshot has changed. A token changed on two sides is a conflict, which the user resolves.

- **Theme choices and token values** sync both ways.
- **Components** go one way, code → design file and claude.ai, with one exception: components implemented from the design file with `/style` are listed in the config's `componentsFromDesign`, and `/sync` never redraws them in the design file.

### Theme

`src/theme/theme.json` holds about ten choices (accent, neutral tint, danger/success/warning, font, base size, radius, density, shadow) plus `overrides`. `src/theme/derive.ts` turns the choices into the full light and dark token set, working in OKLCH so tints and shades stay even across hues. `npm run theme -- generate` writes it into `tokens.css`.

The invariant is that `tokens.css` equals the derived set plus the overrides. `npm run theme -- capture` records any hand edit in `tokens.css` as an override, and `/sync` runs it automatically. Spacing, z-index, motion, font weights and line heights aren't derived; edit them in `tokens.css` directly. Presets live in `src/theme/presets/`.

### Styled and unstyled

Each component has a `.tsx` file and two stylesheets:

- `Name.base.css`: **structure**, always loaded. It holds only what the part needs to work and be visible, in the browser's system colors, with every rule wrapped in `:where()` (zero specificity).
- `Name.css`: **the skin**, everything visual, built from tokens only.

`src/styles/skin.css` lists which skins load, after everything else; `npm run styling` manages it. A styled system loads every skin. An unstyled system starts with none, and each component's skin is turned on once `/style` implements its design.

### Hooks

`.claude/settings.json` runs `.claude/hooks/token-sync.mjs`:

- After Claude edits `tokens.css` or `theme.json`, the hook tells Claude to run `/sync code` once the current request is done.
- When a prompt arrives and code has changes that aren't synced (tokens, or component code by hash), the hook tells Claude to mention it.

## In the repo

| Path | What |
| --- | --- |
| `src/components/` | The components: a `.tsx`, a structural `.base.css` and a visual skin `.css` each |
| `src/styles/` | `base.css` (structure), `global.css` (shared skin) and `skin.css` (which skins load) |
| `src/tokens/tokens.css` | Every token, light and dark |
| `src/theme/` | Theme choices, presets and the derive step |
| `src/docs/` | Docs page (`/`), Theme artboard (`/theme.html`) and sticker sheet (`/sticker-sheet.html`) |
| `design-system.config.json` | Name, namespace, design tool, file IDs, claude.ai link, styling, setup stage |
| `docs/design-tools/` | How Claude reads and writes Paper and Figma |
| `templates/claude/` | Component guides, previews, cover and icons for the claude.ai system |
| `scripts/` | Theme, sync, styling, bundle, export, config, reset, System record, demo update and screenshot scripts |
| `.claude/skills/` | `/setup`, `/sync` and `/style` |
| `.sync/snapshot.json` | Values at the last sync (committed); everything else in `.sync/` is scratch |
| `shots/` | Sticker-sheet screenshot baseline for `npm run shots` |
| `.github/workflows/` | CI on `main`: the blank check and typecheck |
| `CLAUDE.md` | Rules Claude follows when building with or changing the system |

## Scripts

```bash
npm run dev
```
Docs page at `/`, Theme artboard at `/theme.html` (add `?edit` for live controls) and sticker sheet at `/sticker-sheet.html` (add `?theme=dark`).

```bash
npm run typecheck
```

```bash
npm run build
```

```bash
npm run theme -- show
```
Other `theme` commands: `generate`, `capture` and `choices <file> [--keep | --drop a,b]`.

```bash
npm run tokens -- status
```
Shows what's unsynced. `/sync` uses the other `tokens` commands: `plan`, `apply`, `commit`, `init` and `check-code`.

```bash
npm run styling -- status
```
Shows which skins are on. `styled` and `unstyled` switch all of them; `add <Name>` turns on one.

```bash
npm run build:ds
```
Builds the component bundle for claude.ai, as one script that assigns `window.<namespace>`.

```bash
npm run claude-ds -- build
```
Assembles a complete claude.ai Design System in `.sync/outgoing/claude/`.

```bash
npm run reset
```
Turns a set-up repo back into a blank template. It forgets the design file and claude.ai links, the theme and the sync history, and asks first.

```bash
npm run check:blank
```
Fails if the System record isn't blank. CI runs it on `main`.

```bash
npm run shots
```
Compares light and dark sticker-sheet screenshots with the baseline in `shots/`. `npm run shots -- update` replaces the baseline.

```bash
npm run demo:update
```
On `demo` only: merges `main` and keeps the demo's System record. See [Branches](#branches).

## Using the components

```tsx
import { Button, Field, Input } from './src';

<Field.Root>
  <Field.Label>Email</Field.Label>
  <Input type="email" placeholder="you@example.com" />
</Field.Root>
<Button variant="primary">Save</Button>
```

There are 15 components: Accordion, Avatar, Button, Checkbox, Dialog, Field, Input, Menu, Popover, Radio, Select, Switch, Tabs, Toast and Tooltip. `CLAUDE.md` lists the rules and each component's props. For dark mode, set `document.documentElement.dataset.theme = 'dark'`.

## Design-tool notes

- **Figma:** the file gets a Tokens variable collection with Light and Dark modes, a Theme collection for the choices, effect styles for shadows, text styles, and components with variants bound to the variables. The CSS name of each variable is its WEB code syntax. Linking components to code with Code Connect needs a Figma Organization or Enterprise plan.
- **Paper:** values live in Paper's design tokens, with dark values as `--dark-` tokens, and frames are bound to them. Paper has no shadow token type, so shadows are literal values on layers.
