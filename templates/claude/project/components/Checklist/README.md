Checklist is a short list of to-dos, each ticked off when done: "What to do next", "Verified documents".

- **Props:** `items` [{ label, done? }].
- A `color-bg` box, `radius-lg`, `space-5` padding, items `space-3` apart in 14px text. Open items show an empty `color-text-subtle` circle; done items a filled `color-success` tick, with the label struck through in `color-text-muted`.
- **Do** follow it with one `ActionLink` to do the next item. **Don't** use it for choices the person makes; use `Checkbox`.
