Button runs an action: use one `primary` per view, `secondary` (the default) for everything else, `ghost` for toolbars and quiet actions ("Skip", "Clear all", "Not for me"), `inverse` (white) on a navy band, and `danger` only for destructive actions.

- **Provide:** the label as children, a verb in sentence case ("Save", "Delete project"). Icons can sit beside the label; the gap is `space-2`.
- **Props:** `variant` primary · secondary · ghost · inverse · danger; `size` sm (32px) · md (48px, default) · lg (56px) · xl (56px with wide padding, for onboarding footers); `iconOnly` (a round button holding one icon; give it an `aria-label`); `disabled`; and everything a `<button>` takes. `render` swaps the element (for example a link).
- Use it as the `render` target for overlay triggers: `<Dialog.Trigger render={<Button />}>Open</Dialog.Trigger>`.
- **Do** put the primary action last in a row of buttons, as `Dialog.Footer` does. **Don't** put two `primary` buttons in one view, and don't use `danger` for a warning.
- Fills: `color-accent` / `color-accent-text` (primary), `color-surface` + `color-border-strong` outline (secondary), transparent (ghost), `color-surface` with `color-text` on dark bands (inverse), `color-danger` / `color-danger-text` (danger). Corners `radius-md`; icon-only buttons are round.
