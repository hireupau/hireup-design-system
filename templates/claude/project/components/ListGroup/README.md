ListGroup is a rounded white panel of rows separated by hairlines, such as Notifications. Each row is a `ListRow`.

- **ListRow props:** `leading` (an `IconBadge`, or a 48px `Avatar` with `shape="arch"` for a person), `tag` (a `Tag`), `title` (the `title` style: 18px medium), `description` (one line, 14px `color-text-muted`), `action` (usually an `ActionLink`).
- Panel: `radius-xl`, no shadow, 1px `color-border` between rows; rows pad 20px × 24px with `space-4` gaps.
- **Do** put the newest or most urgent row first. **Don't** put more than one action in a row.
