Input is a single-line text field; inside a `Field.Root` it is wired to the label, description and error.

- **Props:** `size` sm (32px) · md (48px, default) · lg (56px), matching the Button heights, plus every `<input>` attribute (`type`, `placeholder`, `required`, `value`/`onChange` or `defaultValue`).
- Fills the container's width. `color-surface` with a `color-border-strong` outline and `radius-md` corners; on focus, the border turns `color-accent` with a 4px `color-accent-subtle` halo; when invalid, `color-danger`.
- **Do** give an example placeholder (`you@example.com`). **Don't** use it without a label.
