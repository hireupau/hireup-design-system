Field groups a label, one control and its helper text, and wires them together for accessibility and validation.

- **Provide:** `Field.Root` > `Field.Label` + one control (`Input`, `Textarea`, `Checkbox`, `Switch`, `Select`) + optional `Field.Description` and `Field.Error`.
- `Field.Label size="lg"` (18px) is for onboarding questions. `Field.Group legend="…"` is a fieldset for a set of checkboxes or radios.
- `Field.Error` shows automatically when native validation fails (`required`, `type="email"`), or always with `match`. Pass `invalid` on `Field.Root` to force the error state.
- Label uses the `label` style; description and error use `caption` in `color-text-muted` and `color-danger`. The parts are spaced by `space-1`.
- **Do** wrap every form control in a Field. **Don't** use the placeholder as the label.
