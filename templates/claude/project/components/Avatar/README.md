Avatar shows a person as a photo, falling back to initials.

- **Provide:** `fallback` (initials, required), `src` and `alt` (describe who it is) for a photo, `size` sm (28px) · md (36px) · lg (48px) · xl (96px) · 2xl (128px), and `shape`.
- **Shape:** photos of people use `shape="arch"`, a fully round top with soft bottom corners (`radius-lg` at 48px and 128px, 16px at 96px). That's the Hireup look for people. `circle` (the default) is for initials-only avatars in tight spaces.
- Initials in `color-accent-subtle-text` on `color-accent-subtle`, `weight-medium`; `tone="neutral"` uses `color-bg` instead. `fallback` can also be an icon or the logo. At 2xl the initials use the heading font.
- **Do** keep initials to two letters. **Don't** use it for logos or non-people; use `IconBadge` for system notices.
