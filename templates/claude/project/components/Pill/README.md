Pill is one rounded option that turns on and off by itself, for picking several from a set ("What support do you offer?"). `RemovablePill` shows a chosen value back with an × and removes it on click. Wrap either in `PillGroup`.

- **Props (Pill):** children, `icon?`, `variant` choice (default) · filter, `pressed` / `defaultPressed` / `onPressedChange`, `disabled`. **RemovablePill:** children, `onRemove`.
- 40px tall, `radius-full`, `space-4` side padding. `choice`: white, `color-border-strong` outline, 14px text. `filter`: navy outline, 12px text, for the filter row above search results. Pressed fills navy (`color-surface-inverse`, `color-text-inverse`). `RemovablePill`: navy outline with an inner ring and a trailing ×.
- **Do** use `choice` for onboarding and filter panels, `filter` for the quick filters above results, and `PillToggleGroup` when exactly one can be on. **Don't** use pills for static labels; use `Chip`.
