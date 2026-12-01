# Design system (Base UI template)

A React component library built on [Base UI](https://base-ui.com) (`@base-ui/react`). Base UI provides behaviour and accessibility; this repo adds the styling, through CSS variables (tokens) and plain CSS.

Base UI's own docs ship in `node_modules/@base-ui/react/docs/`. Read the component's `.md` file there before you change a wrapper or add a new one. Don't rely on memory, because the API changes between minor versions.

## Building UIs with it

Import everything from `src/index.ts`. That import also loads `tokens.css`, the structural `base.css` and the skins listed in `skin.css`.

```tsx
import { Button, Field, Input, Dialog } from './src';
```

Rules:

- **Use the components first.** Don't hand-roll a button, input, menu or modal when one exists here.
- **Use tokens for all custom styling.** Write `var(--color-text-muted)` and `var(--space-4)`, never hex values or raw pixels. The full list is in `src/tokens/tokens.css`.
- Use **one `primary` Button per view** for the main action. Use `secondary` for everything else, `ghost` for toolbar and low-emphasis actions, and `danger` only for destructive actions.
- Wrap form controls in `Field.Root` with a `Field.Label`, so labels, descriptions and errors are wired up for you.
- Open overlays from buttons with the `render` prop: `<Dialog.Trigger render={<Button />}>Open</Dialog.Trigger>`.
- Mount `<TooltipProvider>` and `<ToastProvider>` once at the app root. Show toasts with `useToast().add({ title, description, type })`, where `type` is `info`, `success`, `warning` or `error`.
- Dark mode: set `document.documentElement.dataset.theme = 'dark'`. Components need no changes.
- New Burns (`var(--font-heading)`, regular weight) is only for the display greeting, page titles (`h1`), featured card titles and dialog titles. Section titles, list-card titles, numbers, body and control text are Inter (`var(--font-sans)`). The full type list is in `templates/claude/project/tokens.json` → `type.groups`. When building in Figma, never set New Burns as a font directly (Figma's servers can't load it); apply a New Burns text style or bind `fontFamily` to `theme/fontHeading` as the last step. See `docs/design-tools/figma.md` → Heading font.

| Component | Shape |
| --- | --- |
| `Button` | `variant` primary / secondary / ghost / danger · `size` sm / md / lg |
| `Input` | `size` sm / md / lg · otherwise a normal `<input>` |
| `Field` | `Root`, `Label`, `Description`, `Error` |
| `Checkbox`, `Switch` | children become the label · `checked` / `defaultChecked` / `onCheckedChange` |
| `RadioGroup` + `Radio` | `value` on each `Radio`; `defaultValue` / `onValueChange` on the group |
| `Select` | `items={[{ label, value }]}` · `label` · `placeholder` · `onValueChange` |
| `Dialog` | `Root`, `Trigger`, `Content` (`size`, `showClose`), `Title`, `Description`, `Footer`, `Close` |
| `Popover` | `Root`, `Trigger`, `Content` (`side`, `align`), `Title`, `Description`, `Close` |
| `Menu` | `Root`, `Trigger`, `Content`, `Item`, `Separator`, `Group`, `GroupLabel` |
| `Tooltip` | `<Tooltip content="…"><Button /></Tooltip>` |
| `Tabs` | `Root`, `List`, `Tab`, `Panel` (match them by `value`) |
| `Accordion` | `Root`, `Item`, `Trigger`, `Panel` |
| `Avatar` | `src`, `alt`, `fallback` (initials), `size` sm / md / lg / xl / 2xl, `shape` circle / arch (arch for photos of people) |
| `Tag` | `tone` success / danger / neutral / accent |
| `ActionLink` | accent text action with arrow; `arrow={false}` for "Dismiss"; `render={<a />}` for links |
| `Card` | `variant` flat (default, content) / raised (stats only) / pending / tint · `padding` md / lg · `radius` lg / xl |
| `ListGroup` + `ListRow` | rows with `leading`, `tag`, `title`, `description`, `action` |
| `BookingCard` | `photo`, `initials`, `when`, `title`, `detail`, `pending`, `featured`, `action` |
| `StatBar` | `items={[{ caption, value, action }]}`; one per page |
| `StatTiles` + `StatTile` | `value`, `label`, `tone` default / success / pending / accent, `hint` |
| `Timeline` | `Root`, `Day` (`weekday`, `day`, `label`, `today`); `DateBadge` on its own |
| `Callout` | `title`, `description`, `action`; for opportunities |
| `NavRail` | `items={[{ id, label, icon, dot }]}`, `value`, `onValueChange`, `brand` |
| `IconBadge` | `tone` accent / danger / success · `size` sm / md; one icon as children |
| `IconToggle` | round toggle, `aria-label` required, `pressed` / `onPressedChange` |
| `PillToggleGroup` | `items`, `value` / `onValueChange`, `aria-label`; exactly one on |
| `AppShell` | `nav`, `panel`, `fab`, children; the page moves beside the nav while a panel is open |
| `SidePanel` | `Root` (`label`, `onClose` — leave out for a panel that always shows), `Section` (`title`, `tag`, `meta`); 368px, right |
| `ProfileHeader` | `variant` booking / profile, `photo`, `initials`, `title`, `verified`, `subtitle`, `meta[]`, `tags`, `actions`, children |
| `IconList`, `KeyValueList`, `LabelledText`, `StatusNote` | small facts, label/value rows (`variant` plain / boxed / strong), labelled notes, a quoted update |
| `PromptCard` | `leading`, `title`, `description`, `action` (a `primary` `sm` Button) |
| `WeekCalendar` + `CalendarLegend` | `days[]` (`available` [from, to] or null), `events[]` (`kind` confirmed / pending / cancelled / personal / gap), `now`; `DateRangeSwitcher`, `SyncStatus`, `SegmentedControl` alongside |
| `ProgressBar` | `value`, `label`; inside `Callout size="lg"` for profile completion |
| `Chip` + `ChipGroup` | static pill: `icon`, `avatar`, `count` |
| `IconTile`, `VideoCard`, `TestimonialCard`, `QuoteCard` | profile pieces |

Avatar shapes: `arch` for people in bookings and schedules, `leaf` for people on profiles and testimonials. Section titles are always Inter Medium 24. Calendar text is never below 10px and never bold (semibold at most). Reference screens: `src/prototypes/dashboard.tsx` (with the booking side panel), `bookings.tsx`, `profile.tsx`.

Hireup screens: content cards are flat (no shadow); only `StatBar`, `StatTile` and floating buttons are raised. Wrap a page in `AppShell`; sections sit `space-16` apart in a centred column about 768px wide.

## Working on the library

- `npm run dev`: `/` is the interactive docs page, `/theme.html` is the compact Theme artboard, and `/sticker-sheet.html` is the full sticker sheet (add `?theme=dark` for its dark version).
- `npm run typecheck` must pass.
- Each component is `src/components/Name.tsx` plus two stylesheets:
  - `Name.base.css`: **structure**, imported by the component and always loaded. It holds only what the part needs to work and be visible, in system colors, with every rule wrapped in `:where()` (zero specificity).
  - `Name.css`: **the skin**, everything visual, from tokens only. It loads only if `src/styles/skin.css` lists it.
- `npm run styling -- styled|unstyled|add <Name>|status` manages `skin.css`; `styling` in the config records the mode. In an **unstyled** system, a component gets a skin only once it has been designed in the design file and implemented with `/style <Name>`.
- Class names use the `ds-` prefix. Style state through Base UI's data attributes (`[data-checked]`, `[data-highlighted]`, `[data-disabled]`, …), never through React state.
- Every `:hover`, `:active` or `:focus-visible` rule also matches `.is-hover`, `.is-active` or `.is-focus`, so the sticker sheet can show each state statically. Keep that pattern in new components and add the component to `src/docs/sticker-sheet.tsx`.
- A new token goes in `tokens.css`, in both the light and dark blocks when its colour differs between them, and on the matching "Tokens /" frame in the sticker sheet.

## Branches

- `main` is the blank template; `demo` is Base Design System, made from it. They differ only in the **System record** (`scripts/system-record.mjs`): the config, `theme.json`, `tokens.css`, `skin.css`, `.sync/snapshot.json` and the `shots/` baseline.
- Template work goes on `main` or a branch off it, through a PR, with no changeset. `npm run check:blank` must pass there; CI requires it. Never commit a set-up System record to `main`.
- `demo` only takes System record changes (Theme edits, syncs, `/style` runs). Fix bugs on `main`, then bring them over with `npm run demo:update` on `demo`. Never merge `demo` into `main`.
- `npm run shots` compares the sticker sheet in light and dark with the branch's `shots/` baseline. Changes that shouldn't alter the look must pass it; `npm run shots -- update` replaces it when the look is meant to change.
- `@base-ui/react` stays pinned to `~1.9` until the component wave is done.
- Full detail: the Branches section of `docs/developers.md`.

## Theme: the quick way to restyle everything

`src/theme/theme.json` holds about ten **choices**: accent, neutral tint, danger/success/warning, font, base size, corner radius, density and shadows. `src/theme/derive.ts` turns them into the full light and dark token set, and `npm run theme -- generate` writes that set into `tokens.css`.

- The **Theme artboard** (`/theme.html`) is the compact sheet for designers: the choices on one side, the main components in light and dark on the other. Open `/theme.html?edit` for live controls; Save writes `theme.json` and regenerates `tokens.css`.
- `tokens.css` is always derived + **overrides**. An override is a token someone fine-tuned by hand; it's stored in `theme.json` → `overrides` and wins over the derived value. `npm run theme -- capture` records hand edits as overrides, and `/sync` does this for you.
- To restyle, change the choices, not the derived tokens. Edit individual tokens only for touch-ups.
- Spacing, z-index, motion, font weights and line heights are not derived. They stay as written in `tokens.css`.

## Setup, config and sync

`design-system.config.json` says what this system is called and where its other two copies live: the design file (`designTool` is `paper` or `figma`, plus that tool's file ID) and the claude.ai Design System (`claude.url`). Never hardcode those anywhere else; read the config.

- **`/setup`** (`.claude/skills/setup/SKILL.md`) creates a new system from this template in two passes. Pass 1 creates the design file with only the Theme artboard and pauses for a designer. Pass 2, run with `/setup` again, builds everything else from their choices. `setup.stage` in the config tracks where it is.
- **`/sync design|code|claude`** (`.claude/skills/sync/SKILL.md`) pushes changes from the side you name to the other two. Theme choices and tokens sync both ways. Components go one way, from code out.
- **Design-tool specifics** live in `docs/design-tools/paper.md` and `docs/design-tools/figma.md`. Read the right one before any Paper or Figma call.
- `scripts/tokens.mjs` does the comparing and writing. `.sync/snapshot.json` (committed) records the last synced values, which is how a sync tells "changed here" apart from "changed there". A token changed on two sides is a conflict, and the user picks.
- `npm run build:ds` builds the component bundle for claude.ai. `npm run claude-ds -- build` assembles a complete claude.ai system from `templates/claude/` plus the current code. If you change a component's guide or preview, change it in `templates/claude/project/` too.
- Hooks in `.claude/settings.json`: when you edit `tokens.css` or `theme.json`, finish the request, then run `/sync code`. When a prompt arrives and code has unsynced changes made outside Claude, the hook says so; mention it and offer `/sync code`.
- Never hand-edit `.sync/snapshot.json`. Run `npm run tokens -- status` to see what's unsynced.

## Hireup: light only in the design file

Hireup does not use dark mode. In the Figma file, show light only: no dark preview on the Theme page and no dark variants or dark frames on the Tokens or Components pages. Keep the **Dark** mode in the Tokens variables and the dark block in `tokens.css` as they are, because sync and theme generation rely on both.
