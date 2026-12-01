# Skins are per family, not per component

Components that share parts and states (Dialog, Alert Dialog and Drawer; Menu, Context Menu and Menubar; and so on) form a family with one `Name.base.css` and one `Name.css`, named after the lead member. Members have no files of their own; their differences sit in the family skin under a member class (`ds-drawer-popup`). A component with no siblings is a family of one. Family membership is recorded in the groups file, and `npm run styling` and `/style` act on whole families.

## Considered Options

- **Per-component skins plus a shared family file.** Rejected: two places to look for one look, and skins switched on per member could disagree.
- **A shared parts skin across families** (surface, list rows, as `global.css` held them). Rejected: in an unstyled system, styling Menu's rows would silently restyle Select's. Parts used across families keep only their structure in `base.css`, and each family skins its own copy.

## Consequences

- There is no `Drawer.css` or `Menubar.css`. Look for the family's lead member.
- `/style` on one member rewrites the whole family skin. Members not designed yet keep the template's default rules and are reported.
