# Every component exports its styled parts; simple wrappers sit on top

Every component exports its parts, styled, as a compound API (`Select.Root`, `Select.Trigger`, `Select.Item`, …), so every part Base UI ships can be reached. Where a component has a common, fixed shape and its content is a value or a list (Select, Combobox, Autocomplete, Tooltip, Number Field, OTP Field, Slider, Progress, Meter, Scroll Area), a simple wrapper (`<Select items={…} />`) is added on top, built from those same parts. Parts nobody chooses about (Portal, Positioner, Backdrop, Viewport) are folded into a neighbour, and optional decorations become `show…` props on it.

## Considered Options

- **Compound only.** Rejected: the common case gets verbose, and Claude and product teams reach for the short form most of the time.
- **Simple only, with a growing data shape** (items with groups, separators and so on). Rejected: some parts can never be reached, and the data shape turns into a second, worse API.

## Consequences

- Two ways to write the same Select. Docs and guides lead with the simple wrapper and show the parts for anything beyond it.
- There is one set of styles: the simple wrapper adds no classes of its own beyond its parts'.
