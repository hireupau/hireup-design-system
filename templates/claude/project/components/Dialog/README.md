Dialog is a modal window for a decision or a short task that needs full attention.

- **Provide:** `Dialog.Root` > `Dialog.Trigger render={<Button />}` + `Dialog.Content` holding `Dialog.Title`, `Dialog.Description` and a `Dialog.Footer` of buttons. Close buttons are `Dialog.Close render={<Button />}`.
- **Props:** `Dialog.Content` takes `size` sm (22rem) · md (28rem) · lg (600px) and `showClose` (the × in the corner, on by default). It includes the portal, `color-overlay` backdrop and centering. `Dialog.Root` takes `open`/`onOpenChange`.
- `color-surface`, `radius-lg`, `shadow-lg`, `space-6` padding. The close button is the shared `CloseButton`. Headings inside the body are 16px medium. For a whole profile or preview, use `Sheet` instead. The footer right-aligns its buttons; put the main action last.
- **Do** title it with the question ("Delete project?") and name the action on the button ("Delete"). **Don't** stack dialogs.
