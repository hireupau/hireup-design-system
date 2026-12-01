ProgressBar shows how far along something is, with the percentage beside it, such as profile completion.

- **Props:** `value` (0–100), `label` (names it for screen readers: "Profile complete"), `showValue` (default true), `size` md (default, 20px) · sm (a slim 8px bar for inside a `Callout` whose title already gives the number; turn `showValue` off).
- A 20px rounded track in `color-surface` with a navy `color-surface-inverse` fill; sits well on `color-bg` or a `Callout`.
- **Do** pair it with a sentence that says what's left. **Don't** use it for loading.
