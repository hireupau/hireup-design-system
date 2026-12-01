# The system's CSS sits in cascade layers, and page rules are opt-in

All of the system's CSS ships in named layers, `ds.tokens`, `ds.base` and `ds.skin`, so an app's own unlayered CSS beats it and a Tailwind app can put its utilities above it (`@layer theme, base, ds, components, utilities`). The default CSS styles nothing outside the system's own parts: `body` rules move to an opt-in `page.css`, which the docs pages and the starter app import, and box-sizing applies only to `ds-` parts.

## Considered Options

- **Unlayered CSS, as now.** Rejected: unlayered skins beat every Tailwind utility, so `<Button className="w-full">` loses wherever the skin sets the same property.
- **Ship the `body` rules by default.** Rejected: they restyle the host app's page the moment the package is imported.

## Consequences

- An app overrides a token with a plain `:root` rule, no `!important`.
- `:where()` stays on the bases, inside their layer.
