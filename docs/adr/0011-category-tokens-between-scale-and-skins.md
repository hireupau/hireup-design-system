# Category tokens sit between the global scale and the skins

Per-category control is a layer of real tokens, not a rewrite of skin CSS. Each of three categories (controls, containers, overlays) gets `--ds-<category>-radius`, `-shadow` and `-border-width`, nine tokens in all, which by default point at the global step the skins use today. Skins use them for each category's main surfaces; small inner parts (the Checkbox box, Tooltip, the Tabs indicator, Menu items) stay on the global `radius-sm` and `shadow-sm`. The Theme stores adjustments sparsely in a `categories` block beside `choices`, and precedence is choices → category adjustments → dark choices → overrides.

## Considered Options

- **No new tokens; an adjustment rewrites which global step each skin uses.** Rejected: the design file binds to tokens, so a category change there would have nothing to bind to, and a hand edit could not be captured as an override.
- **Every part in a category follows the category token.** Rejected: pill controls would make checkboxes round like radios, and tooltips would take a dialog's large radius.
- **Categories chosen per system.** Rejected: membership is a property of how a skin is built, so the template fixes it, per part rather than per component (a Select trigger is a control, its popup an overlay).

## Consequences

- Nine more tokens to sync and to bind in Paper and Figma. Defaults reproduce today's look exactly.
- Skins, `/style`, and the plugin and claude.ai guidance must use the category tokens for main surfaces and for custom UI (a hand-built card uses `container-*`).
- A Category is not a Group: groups order components for finding them, and categories adjust their shape together.
