Stats are the only raised elements in Hireup (`shadow-sm`).

- **StatBar** shows two to four key figures side by side: `items` [{ caption, value, action? }]. White, `radius-xl`, hairlines between items; caption 12px `color-text-subtle`, value 16px medium, action an `ActionLink`. One per page, near the top.
- **StatTile** is a count with a label, inside **StatTiles** (three across, 3px apart, stacking on narrow screens): `value`, `label`, `tone` default · success (mint) · pending (dashed outline) · accent (tint), and `hint` (shown on the info icon). `radius-lg`, 120px tall, number in the `stat` style (24px medium).
- **Do** keep labels to two or three words. **Don't** use stats for content; use `Card` or `ListGroup`.
