SegmentedControl is a small lavender track with two or three options and one selected in white, such as Weekly / Monthly, or a map radius.

- **Props:** `items` [{ value, label }], `value` / `defaultValue` / `onValueChange`, `size` md (default) · sm, `aria-label` (required).
- `md`: a round `color-accent-subtle` track of 28px options; the selected one is white. `sm`: 32px with `radius-sm` corners, for compact map controls.
- **Do** use it to switch a view in place. **Don't** use it for more than three options or for form answers; use `RadioGroup`.
