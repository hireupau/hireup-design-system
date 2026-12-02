Sheet is a full-screen modal that slides up from the bottom, for a whole profile or a preview. Use `Dialog` for a short task.

- **Provide:** `Sheet.Root` (`open` / `onOpenChange`, or a `Sheet.Trigger render={<Button />}`) > `Sheet.Content` with an `aria-label`.
- **Props:** `Sheet.Content` takes `showClose` (on by default) and `closeLabel` ("Close profile"). It includes the portal, the `color-overlay` backdrop and a `CloseButton` fixed at `space-12` from the top right.
- White, full width and height, scrolling as one page; slides in over `duration-slow` with `ease-smooth`. A sticky band at the bottom can hold the main action.
- **Do** lay out the content in a centred grid with generous `space-24` top padding. **Don't** open a sheet from a sheet.
