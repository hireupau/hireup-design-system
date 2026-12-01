// Hireup Design System: public API (window.HireupDesignSystemDS).
// Every component wraps a Base UI part and forwards that part's props
// (see base-ui.com); only the props this system adds are spelled out here.
import type { ComponentProps, ReactElement, ReactNode } from 'react';
import { Avatar as BaseAvatar } from '@base-ui/react/avatar';
import { Button as BaseButton } from '@base-ui/react/button';
import { Progress } from '@base-ui/react/progress';
import { Toggle } from '@base-ui/react/toggle';
import { ToggleGroup } from '@base-ui/react/toggle-group';

type BaseProps = Record<string, unknown> & { className?: string | ((state: unknown) => string | undefined); children?: ReactNode };
type Part = (props: BaseProps) => ReactElement;

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'inverse';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';

export interface ButtonProps extends ComponentProps<'button'> {
  /** Visual weight. Use one `primary` per view for the main action. Default `secondary`. */
  variant?: ButtonVariant;
  /** 32 / 48 / 56px, and `xl` 56px with wide padding for onboarding footers. Default `md`. */
  size?: ButtonSize;
  /** A round button holding only an icon; give it an `aria-label`. */
  iconOnly?: boolean;
  /** Replace the rendered element, e.g. `<a />`. */
  render?: ReactElement;
}
export declare function Button(props: ButtonProps): ReactElement;

export interface InputProps extends Omit<ComponentProps<'input'>, 'size'> {
  /** 32 / 48 / 56px. Default `md`. */
  size?: 'sm' | 'md' | 'lg';
}
/** Multi-line text input in the Input look. `autoGrow` grows it with the text. */
export declare function Textarea(props: ComponentProps<'textarea'> & { autoGrow?: boolean }): ReactElement;
/** Text input. Inside a `Field.Root` it is wired to the label, description and error. */
export declare function Input(props: InputProps): ReactElement;

export interface FieldProps {
  /** Force the invalid state (on `Field.Root`). */
  invalid?: boolean;
  disabled?: boolean;
  name?: string;
  children?: ReactNode;
}
/** Groups a label, a control and helper text. */
export declare const Field: {
  Root: Part;
  /** `size="lg"`: 18px, for onboarding questions. */
  Label: (props: BaseProps & { size?: 'md' | 'lg' }) => ReactElement;
  Description: Part;
  Error: Part;
  /** A fieldset with a legend, for a group of checkboxes or radios. */
  Group: (props: ComponentProps<'fieldset'> & { legend: ReactNode }) => ReactElement;
};

export interface CheckboxProps {
  /** Label text, rendered to the right of the box. */
  children?: ReactNode;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  indeterminate?: boolean;
  disabled?: boolean;
  name?: string;
  value?: string;
}
export declare function Checkbox(props: CheckboxProps): ReactElement;

export interface SwitchProps {
  /** Label text, rendered to the right of the track. */
  children?: ReactNode;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  name?: string;
}
/** An on/off toggle that takes effect immediately. Use Checkbox inside forms that submit. */
export declare function Switch(props: SwitchProps): ReactElement;

export interface RadioGroupProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  name?: string;
  children?: ReactNode;
}
export declare function RadioGroup(props: RadioGroupProps): ReactElement;

export interface RadioProps {
  value: string;
  /** Label text, rendered to the right of the circle. */
  children?: ReactNode;
  disabled?: boolean;
}
/** One option inside a `RadioGroup`. */
export declare function Radio(props: RadioProps): ReactElement;

export interface SelectItem {
  label: ReactNode;
  value: string;
  disabled?: boolean;
}
export interface SelectProps<Value extends string = string> {
  items: SelectItem[];
  /** Visible label above the trigger. Omit when the select sits inside a labelled `Field`. */
  label?: ReactNode;
  /** Default "Select…". */
  placeholder?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  value?: Value | null;
  defaultValue?: Value | null;
  onValueChange?: (value: Value | null) => void;
  disabled?: boolean;
  name?: string;
  className?: string;
}
export declare function Select<Value extends string = string>(props: SelectProps<Value>): ReactElement;

export interface DialogContentProps {
  /** 22rem / 28rem / 37.5rem (600px). Default `md`. */
  size?: 'sm' | 'md' | 'lg';
  /** Show the × button in the top-right corner. Default true. */
  showClose?: boolean;
  children?: ReactNode;
}
/** A modal window. `Root` takes `open` / `defaultOpen` / `onOpenChange`. */
export declare const Dialog: {
  Root: Part;
  Trigger: Part;
  Close: Part;
  Content: (props: DialogContentProps & BaseProps) => ReactElement;
  Title: Part;
  Description: Part;
  /** Right-aligned row for the dialog's buttons. */
  Footer: (props: ComponentProps<'div'>) => ReactElement;
};

/** A full-screen modal that slides up, for a whole profile or preview. `Root` takes `open` / `onOpenChange`. */
export declare const Sheet: {
  Root: Part;
  Trigger: Part;
  Close: Part;
  Title: Part;
  /** Includes the portal, backdrop and a `CloseButton` (turn off with `showClose={false}`). */
  Content: (props: BaseProps & { showClose?: boolean; closeLabel?: string }) => ReactElement;
};

/** The 48px square × that closes dialogs, sheets and side panels. Defaults its label to "Close". */
export declare function CloseButton(props: ComponentProps<'button'>): ReactElement;

export interface PopoverContentProps {
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
  /** Gap from the trigger in px. Default 8. */
  sideOffset?: number;
  children?: ReactNode;
}
/** A non-modal floating panel anchored to a trigger. */
export declare const Popover: {
  Root: Part;
  Trigger: Part;
  Close: Part;
  Content: (props: PopoverContentProps & BaseProps) => ReactElement;
  Title: Part;
  Description: Part;
};

export interface MenuContentProps {
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
  children?: ReactNode;
}
/** A list of actions opened from a button. */
export declare const Menu: {
  Root: Part;
  Trigger: Part;
  Group: Part;
  Content: (props: MenuContentProps & BaseProps) => ReactElement;
  Item: Part;
  Separator: Part;
  GroupLabel: Part;
};

export interface TooltipProps {
  /** Text shown in the tooltip. Keep it short; it is not focusable. */
  content: ReactNode;
  /** The element that triggers the tooltip. Must accept a ref and props (e.g. <Button />). */
  children: ReactElement;
  side?: 'top' | 'right' | 'bottom' | 'left';
}
export declare function Tooltip(props: TooltipProps): ReactElement;
/** Wrap the app once so adjacent tooltips open instantly after the first. */
export declare const TooltipProvider: Part;

/** Tabs.Root (`value` / `defaultValue`), List, Tab (`value`), Panel (`value`). */
export declare const Tabs: { Root: Part; List: Part; Tab: Part; Panel: Part };

/** Accordion.Root (`defaultValue: string[]`, `multiple`), Item (`value`), Trigger, Panel. */
export declare const Accordion: { Root: Part; Item: Part; Trigger: Part; Panel: Part };

export interface AvatarProps extends Omit<BaseAvatar.Root.Props, 'children'> {
    src?: string;
    /** Required for images: describe who it is. */
    alt?: string;
    /** Shown while the image loads or if it fails. Usually initials. */
    fallback: ReactNode;
    /** 28 / 36 / 48 / 96 / 128px. Default `md`. */
    size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
    /** `circle` (default); `arch` for photos of people in schedules and bookings (round top, soft bottom); `leaf` for people on profiles and testimonials (one big top-right curve). */
    shape?: 'circle' | 'arch' | 'leaf';
    /** Fill behind the fallback: `accent` (default, lavender) or `neutral` (soft grey), as for the Hireup mark in Messages. */
    tone?: 'accent' | 'neutral';
}
export declare function Avatar({ src, alt, fallback, size, shape, tone, className, ...props }: AvatarProps): import("react").JSX.Element;

export type ToastType = 'info' | 'success' | 'error' | 'warning';
export interface ToastOptions {
  title?: ReactNode;
  description?: ReactNode;
  type?: ToastType;
  /** ms before it closes; 0 keeps it open. */
  timeout?: number;
}
export interface ToastProps {
  children?: ReactNode;
  /** Default timeout in ms. */
  timeout?: number;
  /** Most toasts shown at once. */
  limit?: number;
}
/** Wrap the app once. Then call `useToast().add({ title, description, type })` anywhere inside. */
/** The round status mark at the start of a toast: a tick on blue (success), i (info), ! (warning), × (error). */
export declare function ToastIcon(props: { type?: string }): ReactElement;
export declare function ToastProvider(props: ToastProps): ReactElement;
export declare function useToast(): { add(options: ToastOptions): string; close(id: string): void; toasts: unknown[] };

// ── Hireup patterns ──────────────────────────────────────────────────

// Tag
export type TagTone = 'success' | 'danger' | 'neutral' | 'accent' | 'muted';
export interface TagProps extends ComponentProps<'span'> {
    /** `success` for opportunities, `danger` for cancellations, `neutral` for pending, `accent` for information, `muted` for who can see something ("Private", "Shared with team") and counts ("7 clients"). Default `success`. */
    tone?: TagTone;
    /** `md`: 14px, beside a large figure such as a budget. `count`: a small navy circle holding a number, such as a filter count. */
    size?: 'sm' | 'md' | 'count';
}
/** A short status label above a title, such as "Quick Job" or "Cancellation". Always a word, never colour alone. */
export declare function Tag({ tone, size, className, ...props }: TagProps): import("react").JSX.Element;

// ActionLink
export interface ActionLinkProps extends BaseButton.Props {
    /** Show the trailing arrow. Default `true`; turn it off for actions that stay on the page, such as "Dismiss". */
    arrow?: boolean;
    /** `md` (default): 14px. `lg`: 16px, for a link that leads a section. */
    size?: 'md' | 'lg';
}
/**
 * A text action in the accent colour with a trailing arrow: "See booking →".
 * The secondary action on cards and rows. Renders a <button>; pass `render={<a href="…" />}` for a link.
 */
export declare function ActionLink({ arrow, size, className, children, ...props }: ActionLinkProps): import("react").JSX.Element;

// Card
export type CardVariant = 'flat' | 'raised' | 'pending' | 'tint';
export interface CardProps extends ComponentProps<'div'> {
    /**
     * `flat` (default): white, no shadow, for content cards. `raised`: adds `shadow-sm`, only for stats.
     * `pending`: grey with a dashed outline, for tentative items. `tint`: accent tint, for gaps and suggestions.
     */
    variant?: CardVariant;
    /** `xl` (default, 32px) for content cards; `lg` (12px) for tiles and callouts. */
    radius?: 'lg' | 'xl';
}
/** A surface on the page background, padded 24px all round. Lay out its content with `display: flex` inside. */
export declare function Card({ variant, radius, className, ...props }: CardProps): import("react").JSX.Element;

// IconBadge
export interface IconBadgeProps extends ComponentProps<'span'> {
    /** Tint behind the icon. Default `accent`; `danger` for cancellations and problems. */
    tone?: 'accent' | 'danger' | 'success';
    /** 32 / 48px. Default `md` (48px). */
    size?: 'sm' | 'md';
}
/** A round tinted circle holding one icon (20px), used as the leading visual of a row when there is no person. Decorative. */
export declare function IconBadge({ tone, size, className, ...props }: IconBadgeProps): import("react").JSX.Element;

// IconToggle
export interface IconToggleProps extends Toggle.Props {
    /** Required: what the toggle means, since it shows only an icon. "It went well". */
    'aria-label': string;
}
/** A round, outlined icon button that stays on when pressed, such as thumbs up / down. Pass one 20px icon as children. */
export declare function IconToggle({ className, ...props }: IconToggleProps): import("react").JSX.Element;

// PillToggleGroup
export interface PillToggleItem {
    value: string;
    label: ReactNode;
    /** Optional 14px icon before the label. */
    icon?: ReactNode;
}
export interface PillToggleGroupProps extends Omit<ToggleGroup.Props, 'value' | 'defaultValue' | 'onValueChange' | 'multiple' | 'children'> {
    /** The options, two to four. */
    items: PillToggleItem[];
    /** The selected value (controlled). */
    value?: string;
    /** The selected value to start with (uncontrolled). */
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    /** Name the group for screen readers: "Who can see your notes". */
    'aria-label': string;
    /** `choice` (default): grey outline, 14px. `filter`: navy outline, 12px, for the filter row above results. */
    variant?: 'choice' | 'filter';
}
/** A row of rounded pills where exactly one is on, such as "Private" / "Shared with team". */
export declare function PillToggleGroup({ items, value, defaultValue, onValueChange, variant, className, ...props }: PillToggleGroupProps): import("react").JSX.Element;
export interface PillProps extends Omit<Toggle.Props, 'className'> {
    className?: string;
    /** `choice` (default): grey outline, 14px. `filter`: navy outline, 12px, for the filter row above results. */
    variant?: 'choice' | 'filter';
    /** A 14px icon before the label. */
    icon?: ReactNode;
}
/** One pill that turns on and off by itself, for picking several from a set ("What support do you offer?"). Navy when on. Use `PillToggleGroup` when exactly one can be on. */
export declare function Pill({ variant, icon, children, className, ...props }: PillProps): import("react").JSX.Element;
export interface RemovablePillProps extends Omit<ComponentProps<'button'>, 'onClick'> {
    /** Called when the person removes it. */
    onRemove: () => void;
}
/** A selected value shown back with an ×, such as the chosen filters at the top of a filter panel. Clicking it removes it. */
export declare function RemovablePill({ onRemove, children, className, ...props }: RemovablePillProps): import("react").JSX.Element;
/** Wraps loose `Pill`s and `RemovablePill`s in wrapping rows. */
export declare function PillGroup({ className, ...props }: ComponentProps<'div'>): import("react").JSX.Element;

// ListGroup
/** A rounded white panel of rows separated by hairlines, such as the notifications list. Holds `ListRow`s. */
export declare function ListGroup({ className, ...props }: ComponentProps<'ul'>): import("react").JSX.Element;
export interface ListRowProps extends Omit<ComponentProps<'li'>, 'title'> {
    /** Leading visual: an `IconBadge`, or an `Avatar` (48px, `shape="arch"` for a photo). */
    leading?: ReactNode;
    /** A `Tag` above the title. */
    tag?: ReactNode;
    /** The row's title, in the `title` text style. */
    title: ReactNode;
    /** One line of detail under the title, in `color-text-muted`. */
    description?: ReactNode;
    /** Trailing action, usually an `ActionLink`. */
    action?: ReactNode;
}
/** One row of a `ListGroup`: leading visual, optional tag, title, description and a trailing action. */
export declare function ListRow({ leading, tag, title, description, action, className, ...props }: ListRowProps): import("react").JSX.Element;

// BookingCard
export interface BookingCardProps extends Omit<CardProps, 'title' | 'variant'> {
    /** The client's photo. Falls back to `initials`. */
    photo?: string;
    /** Two letters, shown if there's no photo. */
    initials: string;
    /** Time and place, above the title: "9:00am – 11:30am · Marrickville". */
    when: ReactNode;
    /** "Name — what the session is": "Leila L — Help getting ready for a new job". */
    title: ReactNode;
    /** A line under the title, such as the address. Mostly for `featured`. */
    detail?: ReactNode;
    /** Not yet confirmed: grey card, dashed outline and a "Pending" tag. */
    pending?: boolean;
    /** Today's main booking: a 128px photo and the title in the heading font. */
    featured?: boolean;
    /** Trailing action, usually `<ActionLink>See booking</ActionLink>`. */
    action?: ReactNode;
}
/** A booking in the schedule: the client's photo, when and where, what it is, and an action. */
export declare function BookingCard({ photo, initials, when, title, detail, pending, featured, action, className, ...props }: BookingCardProps): import("react").JSX.Element;

// Stat
export interface StatBarItem {
    /** Small label above the value: "Confirmed this week". */
    caption: ReactNode;
    /** The figure: "$435.55". */
    value: ReactNode;
    /** Optional `ActionLink` under the value. */
    action?: ReactNode;
}
export interface StatBarProps extends ComponentProps<'section'> {
    /** Two to four figures, shown side by side with hairlines between. */
    items: StatBarItem[];
}
/** A raised white bar of key figures, such as earnings at the top of a dashboard. One per page. */
export declare function StatBar({ items, className, ...props }: StatBarProps): import("react").JSX.Element;
export type StatTileTone = 'default' | 'success' | 'pending' | 'accent';
export interface StatTileProps extends ComponentProps<'div'> {
    /** The number. */
    value: ReactNode;
    /** What it counts: "Confirmed sessions". */
    label: ReactNode;
    /** `success` (mint) for confirmed, `pending` (dashed) for waiting, `accent` (tint) for opportunities. Default `default`. */
    tone?: StatTileTone;
    /** Short explanation shown on hover of the info icon and read by screen readers. */
    hint?: string;
}
/** A count with a label, laid out in a row of three. Wrap tiles in `StatTiles`. */
export declare function StatTile({ value, label, tone, hint, className, ...props }: StatTileProps): import("react").JSX.Element;
/** A row of `StatTile`s, three across, stacking on narrow screens. */
export declare function StatTiles({ className, ...props }: ComponentProps<'div'>): import("react").JSX.Element;

// Callout
export interface CalloutProps extends Omit<ComponentProps<'aside'>, 'title'> {
    /** One line saying what's on offer: "Earn up to $205.24 on Friday afternoon". */
    title: ReactNode;
    /** Why it fits, in one sentence. */
    description?: ReactNode;
    /** Usually an `ActionLink`: "Fill this gap". */
    action?: ReactNode;
    /** Content under the description, such as a small `ProgressBar`. */
    children?: ReactNode;
    /** `sm` (default): 14px title, for schedule gaps. `lg`: 18px title and body text, for a page-level prompt such as profile completion. */
    size?: 'sm' | 'lg';
    /** `accent` (default): lavender with a dark edge. `neutral`: page-coloured with a hairline, for a quieter insight. */
    tone?: 'accent' | 'neutral';
}
/** A tinted suggestion with a dark edge, placed among cards to point out an opportunity. At most one per section. */
export declare function Callout({ title, description, action, children, size, tone, className, ...props }: CalloutProps): import("react").JSX.Element;

// Timeline
export interface DateBadgeProps extends ComponentProps<'span'> {
    /** Short weekday: "Tue". Shown uppercase. */
    weekday: string;
    /** Day of the month: "24". */
    day: string | number;
    /** Today: dark badge (`color-surface-inverse`). */
    today?: boolean;
}
/** A round date marker: weekday over day number. Dark for today, white otherwise. */
export declare function DateBadge({ weekday, day, today, className, ...props }: DateBadgeProps): import("react").JSX.Element;
declare function Timeline_Root({ className, ...props }: ComponentProps<'ol'>): import("react").JSX.Element;
export interface TimelineDayProps extends Omit<ComponentProps<'li'>, 'title'> {
    weekday: string;
    day: string | number;
    /** The day's heading: "Today", "Tomorrow", "Thursday". */
    label: ReactNode;
    today?: boolean;
    /** The day's cards: `BookingCard`s, a `Card`, a `Callout`. */
    children?: ReactNode;
}
declare function Timeline_Day({ weekday, day, label, today, children, className, ...props }: TimelineDayProps): import("react").JSX.Element;
/** A schedule down the page: a date badge and a connecting line on the left, each day's cards on the right. */
export declare const Timeline: {
    Root: typeof Timeline_Root;
    Day: typeof Timeline_Day;
};

// NavRail
export interface NavRailItem {
    id: string;
    label: string;
    /** A 16px icon. */
    icon: ReactNode;
    /** Show the yellow attention dot for something new. */
    dot?: boolean;
    /** Render as a link instead of a button. */
    href?: string;
    /** Not available yet: dimmed, with a small lock and `lockedHint` as its tooltip. Clicking it still calls `onValueChange`, so the page can explain. */
    locked?: boolean;
    lockedHint?: string;
}
export interface NavRailProps extends Omit<ComponentProps<'nav'>, 'onSelect'> {
    items: NavRailItem[];
    /** The id of the current page. */
    value?: string;
    onValueChange?: (id: string) => void;
    /** The brand mark at the top. */
    brand?: ReactNode;
}
/** The app's main navigation: a narrow white rail fixed to the left, with icon-and-label items. One per app. */
export declare function NavRail({ items, value, onValueChange, brand, className, 'aria-label': ariaLabel, ...props }: NavRailProps): import("react").JSX.Element;

// AppShell
export interface AppShellProps extends ComponentProps<'div'> {
    /** The `NavRail`. Fixed to the top left. */
    nav: ReactNode;
    /** A `SidePanel`, or nothing. While one is open, the page moves from centred to beside the nav so both fit. */
    panel?: ReactNode;
    /** A floating button fixed to the bottom right, such as help. */
    fab?: ReactNode;
    /** The page content: a column about 768px wide. */
    children?: ReactNode;
    /** `page` (default): a centred column. `wide`: a wider column, for a list beside a map. `full`: the whole height and width, no page padding, for a split view such as Messages. */
    layout?: 'page' | 'wide' | 'full';
}
/**
 * The app frame: nav rail on the left, the page in a centred column, and an optional side panel on the right.
 * The panel slides in when it opens and out when it closes, while the page glides across to make room.
 * Swapping one panel for another keeps the panel in place and fades the new content in.
 */
export declare function AppShell({ nav, panel, fab, children, layout, className, ...props }: AppShellProps): import("react").JSX.Element;

// Calendar
export type CalendarEventKind = 'confirmed' | 'pending' | 'cancelled' | 'personal' | 'gap';
export interface CalendarDay {
    /** "Mon". */
    weekday: string;
    /** Day of the month. */
    day: string | number;
    today?: boolean;
    /** Hours the person is available, [from, to] in 24h decimals ([9, 17] = 9am–5pm), shown as a lavender band. `null`: not available. */
    available?: [number, number] | null;
}
export interface CalendarEvent {
    /** Index into `days`. */
    day: number;
    /** Start and end in 24h decimals: 9.5 = 9:30am. */
    start: number;
    end: number;
    /** Who or what: "Leila L", "Fitness". */
    title: ReactNode;
    /** The time as written: "9am – 11:30am". */
    time: ReactNode;
    /** One short line: "Weekly outing". */
    detail?: ReactNode;
    /** confirmed (navy), pending (dashed), cancelled (pink, struck through), personal (yellow, from another calendar), gap (open time to fill). */
    kind: CalendarEventKind;
    /** Footer label: "Hireup client" (default for bookings) or "Google Calendar". */
    source?: ReactNode;
    onClick?: () => void;
}
export interface WeekCalendarProps extends ComponentProps<'div'> {
    days: CalendarDay[];
    events: CalendarEvent[];
    /** First and last hour shown. Default 8 and 17. */
    startHour?: number;
    endHour?: number;
    /** Draws the current-time line on today's column, in 24h decimals. */
    now?: number;
}
/** A week of bookings by hour: a column per day with availability, bookings, personal events and gaps. Pair it with `CalendarLegend`. */
export declare function WeekCalendar({ days, events, startHour, endHour, now, className, ...props }: WeekCalendarProps): import("react").JSX.Element;
/** The key to a `WeekCalendar`'s colours, in a 3 × 2 grid. Pass `items` to show only some kinds or to name them in the reader's words, such as a client's calendar. */
export declare function CalendarLegend({ items, className, ...props }: ComponentProps<'ul'> & {
    items?: [CalendarEventKind | 'available', string][];
}): import("react").JSX.Element;
export interface DateRangeSwitcherProps extends ComponentProps<'div'> {
    /** The range shown: "23 Nov – 29 Nov". */
    label: ReactNode;
    onPrevious?: () => void;
    onNext?: () => void;
    /** What a step is, for the buttons' labels: "week". */
    unit?: string;
}
/** A pill with previous and next arrows around a date range: ‹ 23 Nov – 29 Nov ›. */
export declare function DateRangeSwitcher({ label, onPrevious, onNext, unit, className, ...props }: DateRangeSwitcherProps): import("react").JSX.Element;
export interface SyncStatusProps extends ComponentProps<'div'> {
    /** What it's connected to: "Connected with Google Calendar". */
    source: ReactNode;
    /** A small logo or icon before the source. */
    icon?: ReactNode;
    /** "Last updated: 10:10am". */
    updated?: ReactNode;
}
/** A muted line saying where data comes from and when it last refreshed. */
export declare function SyncStatus({ source, icon, updated, className, ...props }: SyncStatusProps): import("react").JSX.Element;

// Chip
export interface ChipProps extends ComponentProps<'span'> {
    /** A 14px icon before the label. */
    icon?: ReactNode;
    /** A 36px round picture before the label (an `Avatar` or an image), for people or artists. */
    avatar?: ReactNode;
    /** A small mint count on the top-right corner: 8 shows "+8". */
    count?: number;
    /** `sm`: 12px text, for dense lists. */
    size?: 'sm' | 'md';
}
/** A static white pill naming one thing about a person: a support type, a value, an interest, a compliment. Not clickable. */
export declare function Chip({ icon, avatar, count, size, children, className, ...props }: ChipProps): import("react").JSX.Element;
/** Wraps `Chip`s in rows with 12px gaps. */
export declare function ChipGroup({ className, ...props }: ComponentProps<'div'>): import("react").JSX.Element;

// Details
export interface IconListItem {
    /** A 14–16px icon. */
    icon: ReactNode;
    label: ReactNode;
}
export interface IconListProps extends ComponentProps<'ul'> {
    items: IconListItem[];
    /** `muted` (default) for checklists and statuses; `strong` for facts such as personal details and documents. */
    tone?: 'muted' | 'strong' | 'accent';
    /** `2`: two columns, as for "Why they are a good fit". */
    columns?: 1 | 2;
}
/** A short list of facts or checks, each with a small icon: "Confirmed by David", "Working with Children Check". */
export declare function IconList({ items, tone, columns, className, ...props }: IconListProps): import("react").JSX.Element;
export interface KeyValueItem {
    label: ReactNode;
    value: ReactNode;
}
export interface KeyValueListProps extends ComponentProps<'dl'> {
    items: KeyValueItem[];
    /** `plain` (default): rows of label and value, muted. `boxed`: a grey box, as for "Pay estimate". `strong`: dark labels, as for preferences. */
    variant?: 'plain' | 'boxed' | 'strong';
}
/** Labels with values on one line each: availability by day, a pay estimate, yes/no preferences. */
export declare function KeyValueList({ items, variant, className, ...props }: KeyValueListProps): import("react").JSX.Element;
export interface LabelledTextProps extends Omit<ComponentProps<'div'>, 'title'> {
    /** The short label above: "Mobility". */
    label: ReactNode;
    /** The text, in muted body. */
    children?: ReactNode;
}
/** A small dark label above a muted paragraph, for notes in a plan: "Communication" → how to talk with someone. */
export declare function LabelledText({ label, children, className, ...props }: LabelledTextProps): import("react").JSX.Element;
export interface StatusNoteProps extends ComponentProps<'div'> {
    /** A 24px icon, such as a face, shown in a white circle. */
    icon: ReactNode;
    /** A small muted label above the note: "Update from David". */
    label?: ReactNode;
    children?: ReactNode;
}
/** A short quoted update from a person, with an icon, on a lavender ground: "Feeling tired, but still keen…". */
export declare function StatusNote({ icon, label, children, className, ...props }: StatusNoteProps): import("react").JSX.Element;

// ProfileCards
export interface IconTileProps extends ComponentProps<'div'> {
    /** A 20px icon at the top. */
    icon: ReactNode;
    /** The label at the bottom: "Study and work". */
    children?: ReactNode;
}
/** A white square-ish tile with an icon at the top and a label at the bottom, three across, such as goals a worker supports. */
export declare function IconTile({ icon, children, className, ...props }: IconTileProps): import("react").JSX.Element;
export interface VideoCardProps extends ComponentProps<'div'> {
    /** The still shown before playing. */
    poster: string;
    /** The video. Without one, the play button only shows the caption. */
    src?: string;
    /** Names the video for screen readers: "Jessica's video intro". */
    label: string;
    /** A short caption over the bottom: "Hi, I'm Jessica…". */
    caption?: ReactNode;
}
/** A 16:9 video with a rounded frame, a darkened still, a round play button and an optional caption. */
export declare function VideoCard({ poster, src, label, caption, className, ...props }: VideoCardProps): import("react").JSX.Element;
export interface TestimonialCardProps extends ComponentProps<'figure'> {
    /** The client's photo. Falls back to `initials`. */
    photo?: string;
    initials: string;
    /** What they said. */
    quote: ReactNode;
    /** "James O, 19 January 2023". */
    author: ReactNode;
}
/** A client's words about a worker: leaf-shaped photo, the quote, then who said it and when. */
export declare function TestimonialCard({ photo, initials, quote, author, className, ...props }: TestimonialCardProps): import("react").JSX.Element;
/** A lavender card with one large line in New Burns, such as a fun fact about a person. Its bottom-right corner is a big curve. */
export declare function QuoteCard({ className, children, ...props }: ComponentProps<'blockquote'>): import("react").JSX.Element;

// ProfileHeader
export interface ProfileHeaderProps extends Omit<ComponentProps<'div'>, 'title'> {
    /** Photo URL. Falls back to `initials`. */
    photo?: string;
    initials: string;
    /** `booking`: a 128px arch photo and a 24px New Burns title, for a booking in the side panel. `profile`: a large leaf-shaped photo and a 32px title, for a person's profile. */
    variant?: 'booking' | 'profile';
    /** The name or booking: "Weekly outing with David", "Jessica H". */
    title: ReactNode;
    /** Shows a verified shield after the title. */
    verified?: boolean;
    /** A line under the title in body-lg: "Disability Support Worker". */
    subtitle?: ReactNode;
    /** Muted lines: time, address, "381 Hireup bookings since November 2026". */
    meta?: ReactNode[];
    /** `Tag`s, such as "7 clients" and "Open to work". */
    tags?: ReactNode;
    /** `ActionLink`s in a row: "Message David", "View profile". */
    actions?: ReactNode;
    /** Anything below, such as a `KeyValueList variant="boxed"` for the pay estimate. */
    children?: ReactNode;
}
/** The top of a booking or a person in a side panel: photo, name in New Burns, details, tags and actions, centred. */
export declare function ProfileHeader({ photo, initials, variant, title, verified, subtitle, meta, tags, actions, children, className, ...props }: ProfileHeaderProps): import("react").JSX.Element;

// ProgressBar
export interface ProgressBarProps extends Omit<Progress.Root.Props, 'children'> {
    /** 0–100. */
    value: number;
    /** Names the bar for screen readers: "Profile complete". */
    label: string;
    /** Show the percentage after the bar. Default `true`. */
    showValue?: boolean;
    /** `md` (default): a 20px bar. `sm`: a slim 8px bar, for inside a `Callout` whose title already gives the number. */
    size?: 'sm' | 'md';
    children?: ReactNode;
}
/** A rounded bar showing how far along something is, with the percentage beside it, such as profile completion. */
export declare function ProgressBar({ value, label, showValue, size, className, ...props }: ProgressBarProps): import("react").JSX.Element;

// PromptCard
export interface PromptCardProps extends Omit<ComponentProps<'section'>, 'title'> {
    /** An `IconBadge`. */
    leading?: ReactNode;
    /** A question or prompt: "Is your availability up to date?" */
    title: ReactNode;
    /** Why it matters, in one sentence. */
    description?: ReactNode;
    /** One `Button variant="primary" size="sm"`. */
    action?: ReactNode;
}
/** A white card that asks the person to do one thing, with a small primary button: "Is your availability up to date?". */
export declare function PromptCard({ leading, title, description, action, className, ...props }: PromptCardProps): import("react").JSX.Element;

// SegmentedControl
export interface SegmentedControlProps extends Omit<ToggleGroup.Props, 'value' | 'defaultValue' | 'onValueChange' | 'multiple' | 'children'> {
    /** Two or three short options: [{ value: 'week', label: 'Weekly' }, …]. */
    items: {
        value: string;
        label: ReactNode;
    }[];
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    /** Name the control for screen readers: "Calendar view". */
    'aria-label': string;
    /** `md` (default): a small lavender track. `sm`: a white outlined track, 32px, for map controls. */
    size?: 'sm' | 'md';
}
/** A small lavender track with two or three options and one selected in white, such as Weekly / Monthly. */
export declare function SegmentedControl({ items, value, defaultValue, onValueChange, size, className, ...props }: SegmentedControlProps): import("react").JSX.Element;

// SidePanel
export interface SidePanelProps extends Omit<ComponentProps<'aside'>, 'title'> {
    /** Names the panel for screen readers: "Booking details". */
    label: string;
    /** Called by the close button and the Escape key. Leave it out for a panel that always shows, such as a profile summary: that panel scrolls with the page instead of on its own. */
    onClose?: () => void;
    /** The panel's sections, usually `SidePanel.Section`s. */
    children?: ReactNode;
}
declare function SidePanel_Root({ label, onClose, children, className, ...props }: SidePanelProps): import("react").JSX.Element;
export interface SidePanelSectionProps extends Omit<ComponentProps<'section'>, 'title'> {
    /** The section heading, in the `title` style (18px medium). */
    title?: ReactNode;
    /** A `Tag` above the title, such as "Private" or "Shared with team". */
    tag?: ReactNode;
    /** A muted line or two under the title: "Last updated Oct 23 2026, 5:41pm". */
    meta?: ReactNode;
}
declare function SidePanel_Section({ title, tag, meta, children, className, ...props }: SidePanelSectionProps): import("react").JSX.Element;
/** The panel's main buttons, in a bar stuck to the bottom so they're always in reach. Place it last. */
declare function SidePanel_Footer({ className, children, ...props }: ComponentProps<'div'>): import("react").JSX.Element;
/** A white panel fixed to the right, in sections divided by hairlines. Opens beside the page in an `AppShell`. */
export declare const SidePanel: {
    Root: typeof SidePanel_Root;
    Section: typeof SidePanel_Section;
    Footer: typeof SidePanel_Footer;
};

// EmptyState
export interface EmptyStateProps extends Omit<ComponentProps<'div'>, 'title'> {
    /** A 28px icon, shown in an arch tile on the left. */
    icon?: ReactNode;
    /** One short line: "No sessions booked yet". */
    title?: ReactNode;
    /** What will show here, or what to do next. */
    description?: ReactNode;
    /** Usually one `ActionLink`. */
    action?: ReactNode;
}
/** A white card standing in for content that isn't there yet: an icon, a title, a line and an action. */
export declare function EmptyState({ icon, title, description, action, className, ...props }: EmptyStateProps): import("react").JSX.Element;

// Checklist
export interface ChecklistItem {
    label: ReactNode;
    done?: boolean;
}
export interface ChecklistProps extends Omit<ComponentProps<'ul'>, 'children'> {
    items: ChecklistItem[];
}
/** A grey box of to-dos, each ticked off when done: "What to do next", "Verified documents". */
export declare function Checklist({ items, className, ...props }: ChecklistProps): import("react").JSX.Element;

// StepList
export interface StepListItem {
    title: ReactNode;
    /** One muted line after the title. */
    description?: ReactNode;
    /** An 18px icon in the round marker. Ignored when the list is `numbered`. */
    icon?: ReactNode;
}
export interface StepListProps extends Omit<ComponentProps<'ol'>, 'children'> {
    items: StepListItem[];
    /** `numbered`: navy circles counting 1, 2, 3, for steps in order. `icon` (default): white circles holding each item's icon, for facts about what happens. */
    variant?: 'icon' | 'numbered';
}
/** "How it works": a short list of steps or facts, each with a round marker, a title and an optional line. */
export declare function StepList({ items, variant, className, ...props }: StepListProps): import("react").JSX.Element;

// Icons
type IconProps = ComponentProps<'svg'>;
export declare function LockIcon(props: IconProps): import("react").JSX.Element;
export declare function ArrowRightIcon(props: IconProps): import("react").JSX.Element;
export declare function InfoIcon(props: IconProps): import("react").JSX.Element;
export declare function NavHomeIcon(props: IconProps): import("react").JSX.Element;
export declare function NavBookingsIcon(props: IconProps): import("react").JSX.Element;
export declare function NavExploreIcon(props: IconProps): import("react").JSX.Element;
export declare function NavProfileIcon(props: IconProps): import("react").JSX.Element;
export declare function NavClientsIcon(props: IconProps): import("react").JSX.Element;
export declare function NavMessagesIcon(props: IconProps): import("react").JSX.Element;
