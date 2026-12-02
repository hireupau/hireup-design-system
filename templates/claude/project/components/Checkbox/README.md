Checkbox turns one option on or off, usually inside a form that submits.

- **Provide:** the label as children. Without children it renders the bare box (label it yourself).
- **Props:** `checked`/`defaultChecked`, `onCheckedChange`, `indeterminate` (shows a minus), `disabled`, `name`, `value`.
- An 18px box, `radius-sm`, checked in navy `color-surface-inverse` with a `color-text-inverse` mark.
- **Do** use it for independent options and "select all". **Don't** use it for an instant setting (use Switch) or for one-of-many (use Radio).
