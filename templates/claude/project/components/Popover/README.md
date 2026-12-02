Popover is a non-modal floating panel anchored to a trigger, for extra detail or a small form.

- **Provide:** `Popover.Root` > `Popover.Trigger render={<Button />}` + `Popover.Content` with `Popover.Title` and `Popover.Description` or any content. `Popover.Close` closes it.
- **Props:** `Popover.Content` takes `side` (default bottom), `align` (default center) and `sideOffset` (default 8). A white card: `color-border` outline, `radius-lg`, `shadow-md`, `space-5` padding, max width 22rem; the title is 16px medium. It fades and scales in.
- **Do** use it for content people can read and dismiss. Hover-only hints: use Tooltip. A blocking choice: use Dialog.
