Menu is a list of actions opened from a button.

- **Provide:** `Menu.Root` > `Menu.Trigger` (pass `render={<Button />}`) + `Menu.Content` holding `Menu.Item`s. Group related items with `Menu.Group` + `Menu.GroupLabel`; split groups with `Menu.Separator`.
- **Props:** `Menu.Content` takes `side` (default bottom) and `align` (default start); it includes the portal and positioning. `Menu.Item` takes `onClick` and `disabled`.
- Items are `control-height-sm` rows; the highlighted item fills with `color-surface-hover`. The popup is `color-surface`, `radius-lg`, `shadow-md`.
- **Do** use it for commands. **Don't** use it to pick a value (use Select) or for navigation between pages.
