# Figma adapter

How `/setup` and `/sync` read and write the design side when `design-system.config.json` has `"designTool": "figma"`. Figma's tools come from the Figma connector (`create_new_file`, `use_figma`, `get_screenshot`, `get_variable_defs`, `whoami`, …). Pass `figma.fileKey` from the config as `fileKey` on every call.

**Before the first `use_figma` call in a session, load the `figma-use` skill** (or read the `skill://figma/figma-use/SKILL.md` resource). Before building the component library, also load `figma-generate-library`. They cover the Plugin API gotchas this guide doesn't repeat. A few that matter here: fonts must be loaded with `figma.loadFontAsync` before any text is set; Inter's styles are named `Semi Bold` and `Medium`, not `SemiBold`; change pages with `await figma.setCurrentPageAsync(page)`.

**Prerequisite:** the Figma connector is enabled and signed in, with a seat that can edit files on the chosen team. `whoami` lists the user's plans and seats; a `View` seat can't create or edit.

## What lives where

| Thing | In Figma |
| --- | --- |
| Token values | Variable collection **Tokens**, modes **Light** and **Dark** |
| Theme choices | Variable collection **Theme** (one mode, **Value**), shown on the **Theme** page |
| Shadows | Effect styles `shadow/sm`, `shadow/md`, `shadow/lg` (light) and `shadow/sm (dark)`, … (dark) |
| Type styles | Text styles named after `type.groups` in the claude.ai tokens (`Headings/page-title`, `Text/body`, …) |
| Components | Page **Components**: one component set per component, variants bound to the variables |
| Reference sheets | Page **Tokens**: swatches and scales bound to the variables |

### Tokens collection

One variable per CSS token. Light values go in the **Light** mode and dark values in **Dark**; a token with one value for both themes gets the same value in both modes.

- **Name:** the CSS name with its first `-` turned into `/`, which groups it in Figma's panel: `--color-accent` → `color/accent`, `--text-sm` → `text/sm`, `--control-height-md` → `control/height-md`.
- **Code syntax:** always set `variable.setVariableCodeSyntax('WEB', 'var(--color-accent)')`. **Code syntax is the mapping.** When reading, take the CSS name from code syntax, never by parsing the variable name, because designers may rename or regroup variables.
- **Types:** colors are `COLOR` (`{r, g, b, a}` in 0–1). Sizes, spacing, radii, weights, line heights and z-indexes are `FLOAT` in px, unitless for weights, line heights and z-indexes. Font stacks are `STRING`. Code uses rem for type, spacing and control heights: convert at 16px = 1rem in both directions.
- **Aliases:** `--color-focus-ring` is a variable alias of `color/accent` (`figma.variables.createVariableAlias`) in both modes. Keep it an alias.
- **Scopes:** set them, so pickers only offer sensible variables. Colors that fill surfaces get `FRAME_FILL`/`SHAPE_FILL`; text colors get `TEXT_FILL`; borders get `STROKE_COLOR`; spacing gets `GAP` and the padding scopes; radii get `CORNER_RADIUS`; text sizes get `FONT_SIZE`.
- **Not in Figma:** motion tokens (`--duration-*`, `--ease-*`) have no variable type that fits; they stay in code only.

### Theme collection and page

The collection holds one variable per choice, named `theme/<key>`. Color choices (`theme/accent`, `theme/neutral`, `theme/danger`, `theme/success`, `theme/warning`) are `COLOR`. `theme/fontSize` and `theme/radius` are `FLOAT` (px). `theme/fontSans`, `theme/fontHeading`, `theme/density` and `theme/shadow` are `STRING`. Set code syntax WEB to the choice key (`accent`, `fontSize`, …).

The **Theme** page has one frame named **Theme**, laid out like `/theme.html`:

- A `choices` column: one row per choice, named `theme/<key>`. Each row has a `chip` (colors), whose fill is **bound to the Theme variable**, and a `value` text layer whose characters are **bound to the variable** (`setBoundVariable('characters', …)` for STRING; for FLOAT, write the text and update it on sync). Designers change a choice by editing the variable in the Variables panel, or by changing the chip's fill (which breaks the binding). Both count; see "Reading".
- `preview/light` and `preview/dark`: the same small settings screen as the web Theme page. Bind every fill, stroke, radius, padding and font size to the **Tokens** variables, and set the explicit variable mode on each preview (`setExplicitVariableModeForCollection(tokens, lightModeId / darkModeId)`). Once the component library exists, use instances of its components here, so the previews always match.
- `theme/fontHeading` works like `theme/fontSans` (one family name; any other name becomes `'<Name>', Georgia, 'Times New Roman', serif`). The Headings text styles use it.
- `theme/fontSans` shows one family name. Reading: `system-ui` keeps the stack in `theme.json`; any other name becomes `'<Name>', ui-sans-serif, system-ui, sans-serif`. Figma can't render `system-ui`, so text whose stack starts with `ui-sans-serif`/`system-ui` uses Inter.

### Components

One component set per component on the **Components** page, built with auto layout and variant properties that mirror the props: `Button` → `variant` (primary/secondary/ghost/danger) × `size` (sm/md/lg) × `state` (default/hover/pressed/focus/disabled); `Input` → `size` × `state` (default/hover/focus/invalid/disabled); `Checkbox`, `Radio` and `Switch` → `checked` × `state`; and so on through the sticker sheet. Every fill, stroke, radius, padding, gap and font size is bound to a **Tokens** variable, shadows use the effect styles, and text uses the text styles. Name each component set exactly as its React export (`Button`), and give each a description with its first-sentence summary from `templates/claude/project/components/<Name>/README.md`.

Layer properties like `fills` don't take `var()`. Bind them with `figma.variables.setBoundVariableForPaint`, and use `node.setBoundVariable(field, variable)` for numbers.

## Creating the file (`/setup`)

1. `whoami` → pick the plan (ask if more than one has a Full seat) → `create_new_file({ fileName: config.name, planKey, editorType: "design" })`. Record `figma.fileKey` and `figma.url` with `node scripts/config.mjs set …`.
2. **Variables:** create the **Tokens** collection (rename the default mode to Light, add Dark) and every token variable, then the **Theme** collection. Create the shadow effect styles and the text styles. Do this in one or two `use_figma` calls and return a summary of what was created.
3. **Theme page:** build it as described above, using `/theme.html` (no `?edit`) on the dev server as the reference, then `get_screenshot` it and fix what's off.
4. **The rest** (only after the designer has signed off the theme): the **Tokens** page, then the **Components** page, one component set per `use_figma` call (follow `figma-generate-library`), checking each with a screenshot. Finally, switch the Theme previews to instances of the new components.

## Reading for `/sync`

Run one `use_figma` script that returns JSON (plugin code can `return` a value):

- **Tokens** → `.sync/incoming/design.json` as `{"light": {...}, "dark": {...}}`. Go through `figma.variables.getLocalVariablesAsync()` in the Tokens collection, take the CSS name from `codeSyntax.WEB`, and read `valuesByMode` for Light and Dark. Colors become `#rrggbb`, or `rgb(r g b / a)` when alpha < 1. Floats become `<n>px`, or bare numbers for unitless tokens; convert px to rem where `tokens.css` uses rem. Aliases become `{css-name}`. Shadows come from the effect styles: rebuild the CSS `box-shadow` string from each `DROP_SHADOW` effect.
- **Theme choices** → `.sync/incoming/design-theme.json`. Read each Theme variable. If a `chip` on the Theme page has a literal fill that differs from its variable (the binding was broken by a direct edit), the chip wins; rebind it after the sync.

## Writing for `/sync`

- **Theme choices changed:** set the Theme variables; the bound chips and text follow. Update any FLOAT `value` text by hand.
- **Each entry in `.sync/outgoing/design.json` → `updates`:** set that variable's value in the **Light** or **Dark** mode (`theme` says which), finding it by code syntax. For an approved new token, create the variable using the naming and code syntax rules above. Shadow tokens update their effect style.
- **Removals:** delete the variable. Bound layers keep their last value and show as detached, so list them for the user.
- Everything bound to variables updates itself, including components, the Theme previews and the Tokens page. If component code changed, rebuild those component sets.


## Heading font (New Burns) from the Figma connection

The Figma connection runs on Figma's servers, which can't load fonts installed only on a Mac, so `figma.loadFontAsync({ family: 'New Burns' })` fails and any write to a New Burns text node fails. Don't set `fontName` to New Burns. Instead:

1. Build the text in Inter: set the characters, size, line height and letter spacing first.
2. As the **last** write, either apply a New Burns text style (`Headings/display`, `page-title`, `card-title`, `dialog-title`) with `setTextStyleIdAsync`, or bind the font family to the `theme/fontHeading` variable: `node.setBoundVariable('fontFamily', theme/fontHeading)`.

Both work without loading the font, and the text shows in New Burns in any Figma app that has it. After that, the node can't be written to again (that would need the font), so get everything else right first. All four New Burns text styles have their font family bound to `theme/fontHeading`, so changing that variable changes every heading.

Sizes in the code: display 52 (`--text-3xl`), page title 32 (`--text-2xl`), card title 24 (`--text-xl`, 140%, 1%), dialog title 18 (`--text-lg`).

Headings made this way are laid out with a fallback font until someone's Figma redraws them. The local plugin in `tools/figma-refresh-headings` does that for a whole page in one go: in the Figma desktop app, Plugins → Development → Import plugin from manifest… (once), then run "Hireup: Refresh headings" after each push. Tell the user to run it after pushing pages.
