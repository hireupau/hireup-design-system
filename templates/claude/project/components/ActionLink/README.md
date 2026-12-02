ActionLink is Hireup's text action: accent-coloured, medium weight, with a trailing arrow ("See booking →"). It's the secondary action on rows, cards, stats and callouts.

- **Props:** children (a short verb phrase), `arrow` (default `true`; turn it off for actions that stay on the page, such as "Dismiss"), `disabled`, `onClick`, and `render={<a href="…" />}` to make it a link.
- `size="lg"` is 16px, for a link that leads a section. Use it for every link inside content; never underline plain text instead.
- Text `color-accent` (hover `color-accent-hover`), the `label` style (14px medium, `leading-relaxed`), arrow 16px with a `space-2` gap; the arrow nudges right on hover.
- **Do** use it at the trailing end of a `ListRow`, `BookingCard`, `StatBar` item or `Callout`. **Don't** use it for the page's main action; that's a `primary` `Button` (`size="lg"`).
