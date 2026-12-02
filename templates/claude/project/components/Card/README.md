Card is a surface on the page background. Hireup content cards are **flat**: white with no shadow.

- **Props:** `variant` flat (default) · raised (adds `shadow-sm`; only for stats) · pending (`color-surface-sunken` with a dashed `color-text-subtle` outline) · tint (`color-accent-subtle`); `radius` xl (32px, default) · lg (12px, for tiles and callouts).
- Pads `space-6` (24px) all round. Cards in a stack sit `space-2` (8px) apart. A heading inside is 16px medium Inter.
- **Do** lay out the content inside with flex. **Don't** add shadows to content cards, and don't nest cards.
