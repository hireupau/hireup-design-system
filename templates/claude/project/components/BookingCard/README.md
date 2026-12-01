BookingCard shows a booking: the client's photo, when and where, what the session is, and an action.

- **Props:** `photo` (URL) and `initials` (fallback), `when` ("9:00am – 11:30am · Marrickville"), `title` ("Leila L — Help getting ready for a new job"), `detail` (an extra line, such as the address), `pending` (grey card, dashed outline and a "Pending" tag), `featured` (128px photo, title in New Burns at the `card-title` style; today's main booking only), `action` (`<ActionLink>See booking</ActionLink>`).
- Flat white `Card` (`radius-xl`, no shadow); photo 96px with the arch shape.
- **Do** stack them `space-2` apart inside a `Timeline.Day`. **Don't** use `featured` more than once per page.
