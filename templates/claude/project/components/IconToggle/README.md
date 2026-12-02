IconToggle is a round, outlined icon button that stays on when pressed, such as thumbs up and thumbs down to rate a session.

- **Props:** `aria-label` (required), one icon as children, `pressed` / `defaultPressed` / `onPressedChange`, `disabled`.
- 46px circle, `color-border` outline; pressed: `color-accent` outline and icon on `color-accent-subtle`.
- **Do** pair two for a quick rating, `space-3` apart. **Don't** use it for actions that fire once; that's a `Button`.
