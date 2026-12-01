PillToggleGroup is a row of rounded pills where exactly one is on, such as who can see your notes: "Private" or "Shared with team". For picking several, use `Pill` in a `PillGroup`.

- **Props:** `items` [{ value, label, icon? }] (two to four), `value` / `defaultValue` / `onValueChange(value)`, `variant` choice (default) · filter, `aria-label` (required).
- Same pills as `Pill`: 40px, `radius-full`, white with a `color-border-strong` outline and 14px text; `filter` has a navy outline and 12px text. The selected pill fills navy (`color-surface-inverse`, `color-text-inverse`).
- **Do** use it for a small, visible choice. **Don't** use it for navigation (use `Tabs`) or more than four options (use `Select`).
