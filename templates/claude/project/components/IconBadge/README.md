IconBadge is a round tinted circle holding one icon, used as a row's leading visual when there's no person to show.

- **Props:** `tone` accent (default, `color-accent-subtle`) · danger · success; `size` md (48px, default) · sm (32px); children is one icon (sized to 20px, or 16px when small).
- It's decorative (`aria-hidden`); the row's title carries the meaning.
- **Do** use it for system notices such as a certificate or a cancellation. **Don't** use it for people; use `Avatar`.
