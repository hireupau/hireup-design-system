# Skins stay plain CSS on tokens, not Tailwind classes

The library's skins stay as `Name.css` files written in plain CSS on tokens, beside each `Name.base.css`, instead of moving into Tailwind classes in the component code as shadcn/ui does. A skin as a file is what lets `skin.css` switch it on and off for unstyled systems and what `/style` writes from the design. It also builds straight into the claude.ai bundle, and it works in apps that don't run Tailwind. Tailwind is for apps. They reach the tokens through a generated Tailwind theme and adjust components with `className`, which wins because the skins sit in the `ds` cascade layers (ADR 0004).

## Considered Options

- **Tailwind classes in the components (shadcn style).** Rejected: there'd be no skin file to switch off, `/style` would edit class strings inside components, every consumer would need Tailwind or a precompiled CSS file, and its real benefit (editing copied components) belongs to the copy-and-own model the publishing decision rejected for primitives.

## Consequences

- Each base and skin file wraps its own rules in `@layer ds.base { … }` or `@layer ds.skin { … }`, so the layering holds however it's loaded (Vite dev, the claude.ai bundle, the package's `styles.css`). The bases keep `:where()`.
- The claude.ai bundle is layered too, so its load instructions tell Claude to adjust components with `className` and not to write global element resets, which would beat the skins.
