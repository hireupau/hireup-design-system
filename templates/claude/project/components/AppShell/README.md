AppShell is the app frame: `NavRail` on the left, the page in a centred column, an optional `SidePanel` on the right and an optional floating help button.

- **Props:** `nav` (the `NavRail`), `panel?` (a `SidePanel`), `fab?`, `layout` page (default, a 768px column) · wide (a wider column for search and maps) · full (no column, for Messages), children (the page).
- While a panel is open the page glides from centred to beside the nav; panels swap in place.
- **Do** use one per screen. **Don't** set your own page width; pick a `layout`.
