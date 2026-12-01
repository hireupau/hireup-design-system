Toast is a brief, non-blocking message about something that just happened.

- **Provide:** mount `ToastProvider` once at the app root, then call `useToast().add({ title, description, type })` anywhere inside it. `type` is `info`, `success`, `warning` or `error`. `timeout` is in ms (0 keeps it open).
- Toasts stack in the bottom-right corner, above everything (`z-toast`), and can be swiped away. Each is a navy `color-surface-inverse` card with white text, `radius-lg` and `shadow-lg`, the description in `color-accent-subtle`. A round 28px mark at the start shows the type: a white tick on `color-accent` (success, no green), an "i" on `color-accent-subtle` (info), "!" on `color-warning`, × on `color-danger` (error). The title states the outcome, so the colour is never the only signal. A link in the description is white and underlined.
- **Do** write the title in the past tense ("Saved") with one sentence of detail. **Don't** use a toast for something that needs a decision; use Dialog.
