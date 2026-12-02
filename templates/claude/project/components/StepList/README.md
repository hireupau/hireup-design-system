StepList explains "How it works": a few steps or facts, each with a round marker, a title and an optional line.

- **Props:** `items` [{ title, description?, icon? }], `variant` icon (default) · numbered.
- Markers are 32px circles: `icon` puts each item's 18px icon in a white circle, for facts ("15 minute · Meet & Greet"); `numbered` counts 1, 2, 3 in navy, for steps in order. Title 14px medium, description `color-text-muted`, items `space-4` apart.
- **Do** place it in a `color-bg` box inside a dialog or form, under a 16px medium "How it works" heading. **Don't** go past five items.
