# The Tailwind theme replaces Tailwind's defaults with the system's tokens

Apps get an opt-in `tailwind.css` from the package, generated from `tokens.css` and written as `@theme inline reference`, so every utility points straight at a `--ds-` token and the file adds no variables of its own. Wherever a Tailwind scale and a token scale cover the same thing, the theme replaces Tailwind's scale. Colors, radii, shadows, fonts and text sizes are reset to the tokens only, so `bg-blue-500`, `rounded-2xl` and `text-base` don't exist. Spacing steps 1, 2, 3, 4, 5, 6, 8 and 10 map to `--ds-space-*`, so they follow density. Every other number keeps Tailwind's fixed 0.25rem multiplier for layout sizes like `w-64`. Utility names copy the token names mechanically (`text-text-muted`), with no alias layer.

## Considered Options

- **Keep Tailwind's palette and scales next to ours.** Rejected: Claude and teams drift off-system without noticing, and the scales disagree. Our `text-xl` is 24px but Tailwind's is 20px, and density moves our spacing but not Tailwind's.
- **Tokens-only spacing (reset `--spacing-*`).** Rejected: `w-64` and `h-12` would vanish and every layout size would need an arbitrary value.
- **Friendly aliases (`text-muted` for `--ds-color-text-muted`).** Rejected: a second naming scheme to keep in step, and Claude has to learn a mapping instead of reading the token list.

## Consequences

- The theme can't share an app with shadcn's Tailwind theme, because both define the same utility names.
- The heading font and weight are reached through one custom `heading` utility. Tailwind's `font-*` serves both families and weights, so `font-heading` can only be the family.
- Color utilities need no `dark:`, because the tokens switch with `light-dark()`. The custom `dark:` variant follows the Mode rules (OS default, forced by `data-theme` or `.dark` on an ancestor), except for light forced inside dark, which it can't tell apart.
