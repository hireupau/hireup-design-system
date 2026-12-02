Accordion stacks sections whose content opens in place.

- **Provide:** `Accordion.Root` > one `Accordion.Item value="…"` per section, each with `Accordion.Trigger` (the heading; the chevron is added for you) and `Accordion.Panel`. `defaultValue` takes an array of open values; `multiple` allows several at once.
- Sections are divided by `color-border` rules; panel text is `color-text-muted`. Height animates over `--duration-normal`.
- **Do** use it for FAQs and optional detail. **Don't** hide content people need to complete a task.
