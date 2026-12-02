NavRail is the app's main navigation: a narrow white rail fixed to the top left, with icon-and-label items.

- **Props:** `items` [{ id, label, icon (16px), dot?, href? }]. Use the filled nav icons from the design: `NavHomeIcon`, `NavBookingsIcon`, `NavExploreIcon`, `NavProfileIcon`, `NavClientsIcon`, `NavMessagesIcon`. They take the text colour, so the current tab turns blue on its own., `value` (current id), `onValueChange`, `brand` (the logo at the top).
- 76px wide, `radius-md`; items 60px square with an 11px medium label (the `nav` style). Current item: `color-bg` fill and an accent icon. `dot` adds the yellow `color-highlight` attention dot. `locked` with `lockedHint` shows a lock and explains why a tab isn't available yet.
- **Do** position it `fixed` at `space-2` from the top and left, and keep the page content clear of it. **Don't** use more than seven items, or use it for in-page tabs.
