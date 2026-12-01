Tooltip labels a control on hover and focus with a few words.

- **Provide:** `content` (short text) and one child element that accepts a ref and props, such as a `Button`. Optional `side` (default top).
- Mount `TooltipProvider` once at the app root, so neighbouring tooltips open instantly after the first.
- Inverted: `color-text` fill with `color-bg` text, `caption` size, `radius-sm`.
- **Do** use it to name icon-only buttons. **Don't** put essential or interactive content in it; it cannot be focused.
