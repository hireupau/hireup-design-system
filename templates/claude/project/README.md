{{name}} is Hireup's React component library, built on [Base UI](https://base-ui.com). Base UI provides behaviour and accessibility; this system provides the look, through CSS variables and plain CSS. It is calm and warm: white cards on a pale lavender page, navy text, one strong blue (`color-accent`) for what matters, Inter for everything you read and New Burns, a soft serif, for a few personal headings.

**Status:** every component is designed. Build with them as they are; their guides below describe both behaviour and look.

## Using it

- **Use the components first.** Don't hand-roll a button, input, menu or modal when one exists here. Everything is on `window.{{namespace}}` (or imported from the library's `src/index.ts`).
- **Use tokens for all custom styling.** Write `var(--color-text-muted)` and `var(--space-4)`, never hex values or raw pixels.
- **One `primary` Button per view** for the main action. Use `secondary` (the default) for everything else, `ghost` for toolbar and low-emphasis actions, `inverse` (white) on a navy band, and `danger` only for destructive actions.
- **Quiet actions are ghost buttons.** "Skip", "Clear all", "Not for me" and "Favourite" are `Button variant="ghost" size="sm"` (or `ghost` at full height beside a primary button in a footer). Links inside content are `ActionLink`, never underlined text.
- **Selected means navy.** A checked checkbox, radio or switch, a pressed `Pill` and a chosen option all fill with `color-surface-inverse` and `color-text-inverse`.
- **One close button.** Dialogs, sheets and side panels close with `CloseButton`, a 48px `color-bg` square in the top-right corner.
- **Wrap form controls in `Field.Root` with a `Field.Label`**, so labels, descriptions and errors are wired up for you.
- **Open overlays from buttons with the `render` prop:** `<Dialog.Trigger render={<Button />}>Open</Dialog.Trigger>`.
- **Mount `TooltipProvider` and `ToastProvider` once at the app root.** Show toasts with `useToast().add({ title, description, type })`, where `type` is `info`, `success`, `warning` or `error`.
- **Light only.** Hireup uses the light theme; don't build dark-mode screens. (The tokens carry dark values for future use.)

## Hireup patterns

Build Hireup screens from these before reaching for plain markup: `NavRail` (main navigation), `StatBar` and `StatTiles` (key figures, the only raised elements), `ListGroup` with `ListRow` (notifications and lists), `Timeline` with `BookingCard` (schedules), `Callout` (opportunities), `Card` (any other content, flat), `Tag`, `ActionLink` ("See booking →"), `IconBadge`, `IconToggle`, `Pill`, `RemovablePill`, `PillToggleGroup`, `Chip`, `EmptyState` (anything with nothing in it yet), `Checklist` (to-dos), `StepList` ("How it works"), `Sheet` (a full-screen profile or preview) and `Textarea`. A page's sections are `section-title` headings with their content `space-3` below, and sections sit `space-16` apart in a centred column about 768px wide. The greeting at the top is a `display` heading in New Burns. The page's one main action is a `primary` `Button` at `size="lg"`.

## Content

The voice is plain, short and direct, in sentence case.

- **Buttons say what they do**, as a verb: "Save", "Delete", "Cancel", "Open dialog". No "OK", no "Click here".
- **Titles ask or state the one thing**: "Delete project?". The description gives the consequence in one sentence: "This removes the project for everyone."
- **Toasts are past tense and brief**: title "Saved", description "Your changes are live." Errors say what failed and what to try: "Upload failed" / "Check your connection."
- **Helper text addresses the reader as "you"** and stays short: "We never share it."
- Placeholders show an example, not an instruction: `you@example.com`. The label carries the meaning.
- No emoji, no exclamation marks, no Title Case.

## Colour

- **Grounds.** The page is `color-bg`, a pale lavender (#f6f6fe). Cards, stat bars, dialogs, popups and inputs sit on `color-surface` (white). Recessed or disabled fills use `color-surface-sunken`. Hover and pressed fills use `color-surface-hover` and `color-surface-active`.
- **Text.** Use `color-text` (navy #131b39) for primary copy and `color-text-muted` (#717688) for descriptions, addresses, times and secondary text. `color-text-subtle` is for placeholders, stat captions and group labels only, because it is under 4.5:1. `color-text-disabled` is only for disabled controls.
- **Accent.** `color-accent` (#1920e6) is the single brand hue: primary buttons, text links with an arrow, checked controls, the active nav item, the focus ring. Text on it is `color-accent-text`. Don't use literal white. Tinted fills, such as icon circles, avatar placeholders and the "gap to fill" tile, use `color-accent-subtle` with `color-accent-subtle-text` or `color-text`.
- **Inverse.** Small dark badges, such as today's date on the schedule, use `color-surface-inverse` with `color-text-inverse`.
- **Highlight.** `color-highlight` (yellow) is only for the small attention dot on a nav item or avatar. Never for text or large areas.
- **Status.** `color-danger`, `color-success` and `color-warning` each have a `-subtle` background. Tags use the subtle fill with `color-text`: mint `color-success-subtle` for opportunities ("Quick Job", "High demand near you"), pink `color-danger-subtle` for cancellations. A neutral "Pending" tag uses `color-text-muted` as the fill with `color-text-inverse`. Danger is the only status with a filled button. Always pair a status colour with a word.
- **Borders.** Use `color-border` for hairlines, dividers between list rows and outlined pills, and `color-border-strong` for control outlines. Both are thin, at `border-width` (1px). A pending or tentative card uses a dashed `color-text-subtle` outline.
- **Overlay.** `color-overlay` dims the page behind a modal Dialog.

## Type

The system uses two typefaces. `font-sans` is **Inter**, for body, UI text, section titles and numbers. `font-heading` is **New Burns** (`'New Burns', Georgia, serif`), a serif kept for a few warm, personal moments: the greeting, page titles, the featured card title and dialog titles. Code uses `font-mono`.

- **Headings (New Burns, `weight-regular`):** `display` 52px at `leading-snug` with 0.01em letter spacing, for the greeting or hero ("Good morning, Jessica."), at most one per view. `page-title` 32px. `card-title` 24px at `leading-normal` with 0.01em, for a featured card such as today's booking. `dialog-title` 18px. Use `h1` for display or page titles.
- **Titles (Inter, `weight-medium`):** `section-title` 24px at `leading-snug` with -0.02em letter spacing, for page sections ("Notifications", "Upcoming"). `title` 18px at `leading-normal` with -0.01em, for list-card and notification titles. `stat` 24px with a 32px line height, for numbers in stat tiles. Section titles are Inter, not New Burns.
- **Text (Inter):** nothing is smaller than 14px, except tags and the side navigation labels. The body default is `body`: `text-sm` (14px) at `leading-normal` (1.4). `body-lg` is 16px, for stat labels. `value` is 16px medium, for figures in the stats bar. `label` is 14px medium at `leading-relaxed` (1.6), for labels, buttons, tabs and text links. `emphasis` is 14px semibold, for popover and toast titles. `caption` and `overline` are 14px (`text-xs` and `text-3xs` are kept as names but equal 14px): caption is regular, overline is medium and uppercase, for weekday labels on date badges. There are two exceptions: `tag` (`text-tag`, 12px medium) for tags, and `nav` (`text-2xs`, 11px medium) for the side navigation labels and the round count badge on a tag.
- Three weights only: `weight-regular` 400, `weight-medium` 500, `weight-semibold` 600. No bold. Never set body text in New Burns.

## Space, size and shape

- **4px grid.** The spacing steps are `space-1` (4px) to `space-10` (40px), plus `space-16` (64px) between page sections and between days in a schedule. Use the token, not the pixel value. Cards pad `space-6` (24px) on every side. Stacks of cards sit `space-2` (8px) apart. A heading inside a card or dialog is 16px `weight-medium` Inter (`text-md`); a person's name or a featured card title stays in New Burns.
- **Controls are 48px by default.** Buttons, inputs and selects share three heights: `sm` 32px (`control-height-sm`), `md` 48px (`control-height-lg`, the default) and `lg` 56px (`control-height-xl`), so controls line up in a row. Onboarding footers use Button `size="xl"`: 56px with wider padding. Pills are 40px (`control-height-md`).
- **Radii grow with the surface.** Use `radius-sm` (4px) for tags, checkboxes and list items, `radius-md` (8px) for buttons, inputs and the close button, `radius-lg` (12px) for boxes inside a card, popups and dialogs, and `radius-xl` (32px) for every white content card (bookings, notifications, empty states, the stats bar). A full-screen `Sheet` has no corners. `radius-full` is for pills, avatars, date badges, radios and switches.
- **Photos of people use an arch:** a fully round top and soft bottom corners (`radius-lg` at 48px and 128px, 16px at 96px), not a circle or a square. Icon badges and initials-only avatars stay round (`radius-full`).
- **Elevation is rare.** Only the stats bar and the stat tiles carry `shadow-sm`, a wide, faint shadow (0 2px 20px at 5%), plus the floating help button. Content cards (notifications, bookings, feedback, callouts) are flat white on the page background, with no shadow. Use `shadow-md` for floating popups and `shadow-lg` for dialogs and toasts.

## States

- **Focus:** every interactive control shows a solid `focus-ring-width` (2px) outline in `color-focus-ring` (which aliases `color-accent`) at `focus-ring-offset` (2px), on keyboard focus only. Inputs draw it inset at 1px against an accent border.
- **Inputs** are white with a `color-border-strong` outline and `radius-md`. **Hover** darkens control borders to `color-text-subtle` and fills ghost and secondary buttons with `color-surface-hover`. **Pressed** uses `color-surface-active`, or `color-accent-active` on primary buttons.
- **Disabled:** a `color-surface-sunken` fill, a `color-border` outline, `color-text-disabled` text and a `not-allowed` cursor.
- **Invalid:** the control border and `Field.Error` turn `color-danger`.
- States are styled from Base UI's data attributes (`[data-checked]`, `[data-highlighted]`, `[data-disabled]`, `[data-invalid]`), never from React state. Each `:hover`, `:active` and `:focus-visible` rule also matches `.is-hover`, `.is-active` and `.is-focus`, so a static sheet can show every state. Never use those classes in product code.

## Motion

Motion is short and eases out. `--duration-fast` (100ms) is for colour changes on hover. `--duration-normal` (180ms) is for popups scaling in from 96%, dialogs from 97%, accordion height, the tab indicator and the switch thumb. `--duration-slow` with `--ease-smooth` is for things that travel: the side panel and a `Sheet` sliding up. All of it uses `--ease-out` (`cubic-bezier(0.22, 1, 0.36, 1)`). These three variables are declared in `bundle.css`.

## Layering

From bottom to top: page content, then `z-popover` (50) for popover, menu, select and tooltip, then `z-modal` (100) for the dialog, the sheet and their backdrops, then `z-toast` (200), so toasts stay above everything.

## Iconography

The icons are a small, built-in set of 16 × 16 line icons. Each has a 1.75–2px stroke with round caps and joins, and is drawn in `currentColor` so it takes the colour of its text: check, minus, chevron down, chevron up-down and ×. They are internal to the components (checkbox, select, accordion, dialog and toast close). The SVGs are in the Icons asset group, inked in `color-text`. There is no general icon library and no emoji. If a product needs more icons, choose a line set with the same 16px grid and stroke weight.

## Logo

The Hireup logo isn't in the system yet. Until it is, use a plain placeholder mark in `color-accent` and never redraw the real logo.
