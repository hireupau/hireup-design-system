ProfileHeader is the top of a booking or a person in a side panel: photo, name in New Burns, details, tags and actions, centred.

- **Props:** `photo?`, `initials`, `variant` booking (128px arch photo, 24px title) · profile (large photo, 32px title), `title`, `verified?`, `subtitle?`, `meta?` (muted lines), `tags?`, `actions?` (`ActionLink`s), children (anything below).
- Long titles wrap; everything is centred with `space-2` to `space-4` between parts.
- **Do** put it first in a `SidePanel`. **Don't** use it in the page column; use `BookingCard` there.
