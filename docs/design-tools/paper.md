# Paper adapter

How `/setup` and `/sync` read and write the design side when `design-system.config.json` has `"designTool": "paper"`. Paper's tools are `mcp__paper__*`. Load Paper's guide once per session first: `get_guide({ topic: "paper-mcp-instructions" })`. Pass `paper.fileId` from the config as `fileId` on every call.

**Prerequisite:** the Paper desktop app is open, its MCP server is on, and Claude Code has it:

```bash
claude mcp add paper --transport http http://127.0.0.1:29979/mcp --scope user
```

MCP servers load when a session starts, so after adding one, the user restarts the session.

## What lives where

| Thing | In Paper |
| --- | --- |
| Token values | The file's design tokens (`get_tokens` / `set_tokens` / `create_tokens`) |
| Theme choices | The **Theme** artboard |
| Token reference sheets | Artboards `Tokens / Color`, `Tokens / Typography`, `Tokens / Radius, spacing, elevation`, plus each with ` (Dark)` |
| Components | One artboard per sticker-sheet section (`Button`, `Input & Field`, …), plus each with ` (Dark)` |

### Design tokens

A Paper token holds one value, so each theme has its own set:

- **Light:** named exactly as the CSS variables (`--color-accent`).
- **Dark:** the same name with a `--dark-` prefix (`--dark-color-accent`). Only tokens that differ in the dark block of `tokens.css` have one (the colors). Drop the prefix to get the CSS name.
- Light frames reference light tokens with `var(--…)`; `(Dark)` frames reference the `--dark-` tokens. So editing a token in Paper's token panel restyles every frame bound to it.
- Paper tokens are the source of truth for both themes. A chip bound to `var(--x)` has no literal fill to read; ignore it and use the token.
- Paper has no shadow, motion or z-index token types. `--shadow-*` values live as text in the `value` layers of `Tokens / Radius, spacing, elevation` (and its `(Dark)` twin), and the shadows on component layers are literals.
- Paper stores sizes in px (`--text-sm` is `14px`). Code uses rem for type, spacing and control heights: convert at 16px = 1rem in both directions, so a px value never reaches `tokens.css` for a token that is rem there.
- `--color-focus-ring` is `var(--color-accent)` for light and `var(--dark-color-accent)` for dark. Keep both as aliases.

### Token frames

Each token on a `Tokens /` frame is a group **named exactly as its CSS variable** (`--color-accent`) holding a `chip` (colors only, bound to the token) and a `value` text label. The labels are display only: after any write to a token, update its label.

### Theme artboard

One artboard named **Theme**, top-left of the page, 1800px wide. It has two parts:

- A `choices` column with one group per choice, named `theme/<key>`: `theme/accent`, `theme/neutral`, `theme/danger`, `theme/success`, `theme/warning`, `theme/fontSans`, `theme/fontSize`, `theme/radius`, `theme/density`, `theme/shadow`. Each has a `value` text layer. The color groups also have a `chip`, and font, size, radius, density and shadow have a `sample`.
- `previews` holding `preview/light` and `preview/dark`: a small settings screen (header, tabs, four fields, toggles, buttons, menu, toast) bound to the tokens (`var(--…)` / `var(--dark-…)`).

Reading and writing choices:

- Color chips hold **literal hex fills**; they are the choices, not tokens. When a chip's fill and its `value` text disagree, the fill wins. For every other choice, read the `value` text.
- `fontSize` and `radius` are px numbers (`14px`, `6px`). `density` is `compact`, `default` or `comfortable`. `shadow` is `none`, `subtle` or `strong`.
- `theme/fontSans` shows one family name, not a stack. Reading: `system-ui` keeps the stack in `theme.json`; any other name becomes `'<Name>', ui-sans-serif, system-ui, sans-serif`. Writing: show the first family of the stack, or `system-ui` for the default stack, and set the `sample` text to that family.
- The previews follow the tokens on their own. Only their shadows are literals: after a `shadow` change, rewrite the box-shadows on `app`, `menu`, `toast` and the secondary button from the new `--shadow-*` values.

## Creating the file (`/setup`)

1. `create_file({ name: "<config.name>" })`, then `open_file` with the returned ID. Record it: `node scripts/config.mjs set paper.fileId <id>` and `paper.url` = `https://app.paper.design/file/<id>`.
2. **Tokens:** `create_tokens` for every light token in `tokens.css` (px for sizes) and a `--dark-` token for every color in the dark block. Do this before drawing, so frames can bind to them.
3. **Theme artboard:** draw it as described above, using `/theme.html` (no `?edit`) on the dev server as the reference. Choices come from `src/theme/theme.json`. Build it in small `write_html` steps, screenshot it, fix what's off, then `finish_working_on_nodes`.
4. **The rest** (only after the designer has signed off the theme): the `Tokens /` frames and component frames from `/sticker-sheet.html` and `/sticker-sheet.html?theme=dark`, bound to the tokens, in the same grid as the web page: tokens in the left column, controls in the middle, overlays on the right, dark set to the right of the light set. Name every frame, group, `chip` and `value` as above.

## Reading for `/sync`

- **Tokens** → `.sync/incoming/design.json` as `{"light": {"color-accent": "#3b5bdb", …}, "dark": {…}}`. `light` is `get_tokens` without the `--dark-` ones, plus the `--shadow-*` labels in the light Radius frame. `dark` is the `--dark-` tokens with the prefix dropped, plus the `(Dark)` Radius frame's shadow labels. Names drop the `--`; px becomes rem where `tokens.css` uses rem. Include every token, changed or not.
- **Theme choices** → `.sync/incoming/design-theme.json` as `{"accent": "#3b5bdb", "fontSize": 14, "fontSans": "system-ui", …}`.

## Writing for `/sync`

- **Theme choices changed:** update the Theme artboard's `value` text, chips and samples, plus the preview shadows if `shadow` changed.
- **Each entry in `.sync/outgoing/design.json` → `updates`:** `theme: light` → `set_tokens` on that token (`create_tokens` for an approved new one), then update its `value` label. `theme: dark` → the same on the `--dark-` token and the `(Dark)` label.
- **Removals:** delete the token and its `--dark-` twin (`set_tokens` with `delete: true`) and remove the matching groups.
- Frames bound to tokens follow on their own. Shadow changes, and changes to tokens a frame doesn't reference, leave frames stale: redraw those from the sticker sheet. If component code changed, redraw those component frames.
