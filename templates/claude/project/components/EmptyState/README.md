EmptyState stands in for content that isn't there yet: no sessions booked, no bio written, no clients on this part of the map.

- **Props:** `icon?` (28px, shown in an arch tile on the left), `title?` (one short line), `description?` (what will show here, or what to do), `action?` (usually one `ActionLink`).
- A white card: `radius-xl`, `space-6` padding. Title 16px medium; description 14px `color-text-muted`. With an icon the parts sit in a row; without, they stack.
- **Do** say what will appear and offer the one next step. **Don't** use a dashed or grey box; every empty state uses this card.
