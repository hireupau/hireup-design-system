Timeline lays out a schedule down the page: a round date badge on a connecting line at the left, each day's cards on the right.

- **Timeline.Root** wraps the days (`space-16`, 64px, apart). **Timeline.Day** takes `weekday` ("Tue"), `day` (24), `label` ("Today", "Tomorrow", "Thursday"), `today` (dark badge), and the day's cards as children (`BookingCard`s, then a `Callout` if there's a gap), `space-2` apart.
- **DateBadge** (`weekday`, `day`, `today`) is also available on its own: a 56px circle, weekday as an uppercase overline over the day number; dark (`color-surface-inverse`) for today.
- **Do** order days from today forward and label the first two "Today" and "Tomorrow". **Don't** put a date badge on anything that isn't a day.
