# One component model in both design tools

A component in the design file follows the code's names exactly. In Figma, each React export is one component set (`Button`); a compound part is a set named `Parent/Part` (`Menu/Item`); each property is named after its prop and takes the prop's values. Paper has no components, so each combination of properties and state is a token-bound master frame, named in Figma's variant syntax (`Button / variant=primary, size=md, state=hover`), and redrawn from code when its structure changes. The names are the mapping between code, Figma and Paper, so `/style` and `/sync` read either tool without a translation table, and adopting Paper's own components later only changes how frames are built, not what they are called.

## Considered Options

- **Designer-friendly names** ("Type: Primary"). Rejected: every tool would need a translation table to reach the code.
- **Split large sets per variant** (`Button/Primary`) to stay under about 30 combinations. Rejected: it breaks one-set-per-export. Large sets are accepted, revisited only past about 150 combinations.
- **A Paper-specific naming scheme.** Rejected: two schemes for one model.

## Consequences

- The sticker sheet renders every combination the design file holds, labelled with the same `prop=value, state=…` names, so each design-file component maps one-to-one to a cell on the page.
- Interaction states are `default`, `hover`, `active`, `focus` and `disabled`. `pressed` stays Toggle's "on" and Tabs shows `selected`, so names don't collide with Base UI's data attributes.
- Hidden base components (`.Menu/Item`) are shared within a family only, never across families, matching per-family skins.
