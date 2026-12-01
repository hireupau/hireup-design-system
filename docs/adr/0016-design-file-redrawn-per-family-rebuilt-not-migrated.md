# The design file is redrawn per family, and rebuilt rather than migrated

Components in the design file are bound to tokens, so token changes reach them on their own; only a structural change in code needs a redraw. The sync snapshot keeps a hash per unit (each family, the Theme previews, the Icons page, the usage notes), and `/sync code` redraws only the units whose hash changed, always a whole family in light and dark. Each family's hash is committed as soon as it lands, with a resume ledger, so a redraw stopped by Figma's daily call limit loses nothing. When the design file's model or names change wholesale (the `--ds-` rename, group pages, master frames), the file is not migrated in place: one shared "Building the file" procedure, used by `/setup` and `/sync code --rebuild-design`, draws a new file from code and leaves the old one untouched.

## Considered Options

- **Redraw every component on every component change.** Rejected: 37 components as Figma sets or Paper master frames runs to 100–150 Figma calls, most of a day's 200.
- **One hash for all component code, as `componentsHash` has it.** Rejected: any edit redraws everything, and a sync stopped partway can't tell which families are done.
- **Migrate existing design files in place** (rename tokens, move frames onto group pages, rebind). Rejected: the old artboards share almost nothing with the new model, the only existing file is the demo's, and a rename looks like every token removed and re-added.

## Consequences

- Families designed in the design file (`familiesFromDesign`) are never redrawn. Only members missing from the file are drawn, as "To design" frames in an unstyled system.
- Switching design tools or recovering a broken file uses the same rebuild path. It always starts a new file and never wipes one.
- The demo gets a new design file after the build; its old Paper file is dropped from the config, not deleted.
