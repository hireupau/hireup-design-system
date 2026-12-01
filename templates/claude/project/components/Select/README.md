Select picks one value from a short list.

- **Provide:** `items={[{ label, value, disabled? }]}`. Use `label` for a visible label (omit it inside a labelled `Field`) and `placeholder` (default "Select…").
- **Props:** `size` sm (32px) · md (48px, default) · lg (56px), white with a `color-border-strong` outline like `Input`, `value`/`defaultValue`, `onValueChange`, `disabled`.
- The popup matches the trigger's width; the selected item shows a `color-accent` check.
- **Do** use it for 4–15 options. Fewer: use RadioGroup. Actions rather than values: use Menu.
