Callout is a tinted suggestion with a dark left edge, placed among cards to point out an opportunity, such as a gap in the schedule that could be filled.

- **Props:** `title` (one line, 14px medium), `description` (one sentence, 14px `color-text-muted`), `action` (an `ActionLink`), `size` sm (default) · lg (18px title, for a page-level prompt), and children (shown under the description, such as a slim `ProgressBar`).
- `color-accent-subtle` fill, 3px `color-surface-inverse` left edge, `radius-lg`. `tone="neutral"` uses `color-bg` for an information note.
- **Do** keep it to one per section, after the cards it relates to. **Don't** use it for errors or warnings; it's for opportunities.
