Textarea is multi-line text input, in the same look as `Input`. Inside a `Field.Root` it is wired to the label, description and error.

- **Props:** `autoGrow` (grows with the text, starting one line tall), `rows` (default 3), plus every `<textarea>` attribute.
- White, `color-border-strong` outline, `radius-md`, 14px text, `space-3` × `space-4` padding; focus turns the border `color-accent` with a `color-accent-subtle` halo. Resizes vertically unless `autoGrow`.
- **Do** give an example placeholder ("E.g. I'd like help with my weekly shop"). **Don't** use it for one-line answers; use `Input`.
