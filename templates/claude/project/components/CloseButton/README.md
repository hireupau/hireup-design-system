CloseButton is the one × that closes a dialog, a sheet or a side panel. `Dialog.Content`, `Sheet.Content` and `SidePanel` already include it; use it on its own only for a custom overlay.

- **Props:** everything a `<button>` takes. `aria-label` defaults to "Close"; name what closes when it helps ("Close profile").
- A 48px square (`control-height-lg`), `radius-md`, `color-bg` fill with a 20px navy ×; hover `color-surface-hover`.
- **Do** keep it in the top-right corner. **Don't** draw another × button.
