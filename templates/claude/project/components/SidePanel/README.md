SidePanel is a white panel fixed to the right, in sections divided by hairlines, for the details of a booking, a person or a form. In an `AppShell` the page moves aside to make room.

- **Provide:** `SidePanel.Root` (`label`, `onClose?`) > `SidePanel.Section`s (`title?`, `tag?`, `meta?`) > optional `SidePanel.Footer` last, holding the panel's buttons.
- The `CloseButton` sits in the top-right corner when `onClose` is set; Escape closes too. Without `onClose` the panel always shows (such as a profile summary) and scrolls with the page instead of on its own. Section titles are 18px medium. The footer sticks to the bottom with `shadow-up` and hides when empty.
- **Do** put the panel's one primary action in the footer. **Don't** nest a dialog's worth of form in a section; give it its own panel.
