The system's five built-in icons, copied from `src/components/icons.tsx`: 16 × 16 line icons with round caps, at a 2px stroke (check, minus) or 1.75px (chevrons, ×).

In code they draw in `currentColor` and take the colour of their text. These files are inked in `color-text` (light, `#1c1c1a`), because an `<img>` can't inherit colour. Put them on light grounds only, or use the inline SVG with `stroke="currentColor"` in product code.

- `check`: checkbox mark and the selected item in Select.
- `minus`: indeterminate checkbox.
- `chevron-down`: Accordion trigger.
- `chevron-up-down`: Select trigger.
- `x`: close buttons in Dialog and Toast.
