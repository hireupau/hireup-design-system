/*
 * Sticker sheet: every token and every component state on one static page,
 * laid out as fixed-width frames so it can be drawn into the design file
 * (Paper or Figma).
 *
 * Token values are read from the live CSS (getComputedStyle), so this page
 * always reflects tokens.css. Popup surfaces are drawn as static markup
 * using the same classes the real components use.
 */
import { StrictMode, useEffect, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Accordion,
  ActionLink,
  Avatar,
  BookingCard,
  Callout,
  Card,
  DateBadge,
  IconBadge,
  IconToggle,
  ListGroup,
  ListRow,
  NavBookingsIcon,
  NavClientsIcon,
  NavExploreIcon,
  NavHomeIcon,
  NavMessagesIcon,
  NavProfileIcon,
  NavRail,
  PillToggleGroup,
  Pill,
  PillGroup,
  RemovablePill,
  CloseButton,
  StatBar,
  StatTile,
  StatTiles,
  Tag,
  Timeline,
  Button,
  Checkbox,
  Field,
  Input,
  Radio,
  RadioGroup,
  Select,
  Switch,
  Tabs,
  Textarea,
  EmptyState,
  StepList,
  Checklist,
} from '../index';
import { ToastIcon } from '../components/Toast';
import { CheckIcon, XIcon } from '../components/icons';
import config from '../../design-system.config.json';
import './sheet.css';

const theme = new URLSearchParams(location.search).get('theme') === 'dark' ? 'dark' : 'light';
document.documentElement.dataset.theme = theme;

/* ── Token readers ─────────────────────────────────────────────────── */

function useToken(name: string) {
  const [value, setValue] = useState('');
  useEffect(() => {
    setValue(getComputedStyle(document.documentElement).getPropertyValue(name).trim());
  }, [name]);
  return value;
}

function Frame({ id, title, note, children }: { id: string; title: string; note?: string; children: ReactNode }) {
  return (
    <section className="sheet-frame" id={id} data-paper-frame={title}>
      <header className="sheet-frame-header">
        <h2>{title}</h2>
        {note && <p>{note}</p>}
      </header>
      {children}
    </section>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="sheet-row">
      <div className="sheet-row-label">{label}</div>
      <div className="sheet-row-items">{children}</div>
    </div>
  );
}

function Cell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="sheet-cell">
      <div className="sheet-cell-item">{children}</div>
      <div className="sheet-cell-label">{label}</div>
    </div>
  );
}

function ColorSwatch({ name }: { name: string }) {
  const value = useToken(name);
  return (
    <div className="sheet-swatch" data-token={name}>
      <div className="sheet-swatch-chip" style={{ background: `var(${name})` }} />
      <div className="sheet-token-name">{name}</div>
      <div className="sheet-token-value">{value}</div>
    </div>
  );
}

function TokenLine({ name, children }: { name: string; children: ReactNode }) {
  const value = useToken(name);
  return (
    <div className="sheet-token-line" data-token={name}>
      <div className="sheet-token-demo">{children}</div>
      <div className="sheet-token-name">{name}</div>
      <div className="sheet-token-value">{value}</div>
    </div>
  );
}

/* ── Token frames ──────────────────────────────────────────────────── */

const colorGroups: Record<string, string[]> = {
  Surfaces: ['bg', 'surface', 'surface-sunken', 'surface-hover', 'surface-active', 'overlay', 'surface-inverse', 'text-inverse', 'highlight'],
  'Borders & text': ['border', 'border-strong', 'text', 'text-muted', 'text-subtle', 'text-disabled'],
  Accent: ['accent', 'accent-hover', 'accent-active', 'accent-text', 'accent-subtle', 'accent-subtle-text'],
  Status: [
    'danger',
    'danger-hover',
    'danger-subtle',
    'success',
    'success-subtle',
    'warning',
    'warning-subtle',
    'focus-ring',
  ],
};

function ColorTokens() {
  return (
    <Frame id="tokens-color" title="Tokens / Color" note="Edit any swatch fill. Keep the label; it maps to the CSS variable.">
      {Object.entries(colorGroups).map(([group, names]) => (
        <Row key={group} label={group}>
          <div className="sheet-swatch-grid">
            {names.map((n) => (
              <ColorSwatch key={n} name={`--color-${n}`} />
            ))}
          </div>
        </Row>
      ))}
    </Frame>
  );
}

function TypeTokens() {
  const sizes = ['3xs', '2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl'];
  const weights = ['regular', 'medium', 'semibold'];
  return (
    <Frame id="tokens-type" title="Tokens / Typography" note="Change the font family, sizes and weights.">
      <Row label="Family">
        <div className="sheet-stack">
          <TokenLine name="--font-sans">
            <span style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-xl)' }}>Aa Sans</span>
          </TokenLine>
          <TokenLine name="--font-heading">
            <span style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--text-xl)' }}>Aa Heading</span>
          </TokenLine>
          <TokenLine name="--font-mono">
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xl)' }}>Aa Mono</span>
          </TokenLine>
        </div>
      </Row>
      <Row label="Size">
        <div className="sheet-stack">
          {sizes.map((s) => (
            <TokenLine key={s} name={`--text-${s}`}>
              <span style={{ fontSize: `var(--text-${s})` }}>The quick brown fox</span>
            </TokenLine>
          ))}
        </div>
      </Row>
      <Row label="Weight">
        <div className="sheet-stack">
          {weights.map((w) => (
            <TokenLine key={w} name={`--weight-${w}`}>
              <span style={{ fontSize: 'var(--text-lg)', fontWeight: `var(--weight-${w})` }}>Weight {w}</span>
            </TokenLine>
          ))}
        </div>
      </Row>
    </Frame>
  );
}

function ShapeTokens() {
  return (
    <Frame id="tokens-shape" title="Tokens / Radius, spacing, elevation">
      <Row label="Radius">
        {['sm', 'md', 'lg', 'xl', 'full'].map((r) => (
          <TokenLine key={r} name={`--radius-${r}`}>
            <div className="sheet-radius-demo" style={{ borderRadius: `var(--radius-${r})` }} />
          </TokenLine>
        ))}
      </Row>
      <Row label="Spacing">
        <div className="sheet-stack">
          {['1', '2', '3', '4', '5', '6', '8', '10', '16'].map((s) => (
            <TokenLine key={s} name={`--space-${s}`}>
              <div className="sheet-space-demo" style={{ width: `var(--space-${s})` }} />
            </TokenLine>
          ))}
        </div>
      </Row>
      <Row label="Control height">
        {['sm', 'md', 'lg'].map((s) => (
          <TokenLine key={s} name={`--control-height-${s}`}>
            <div className="sheet-height-demo" style={{ height: `var(--control-height-${s})` }} />
          </TokenLine>
        ))}
      </Row>
      <Row label="Shadow">
        {['sm', 'md', 'lg'].map((s) => (
          <TokenLine key={s} name={`--shadow-${s}`}>
            <div className="sheet-shadow-demo" style={{ boxShadow: `var(--shadow-${s})` }} />
          </TokenLine>
        ))}
      </Row>
    </Frame>
  );
}

/* ── Component frames ──────────────────────────────────────────────── */

const variants = ['primary', 'secondary', 'ghost', 'danger'] as const;
const states = [
  { label: 'Default', className: undefined, disabled: false },
  { label: 'Hover', className: 'is-hover', disabled: false },
  { label: 'Pressed', className: 'is-active', disabled: false },
  { label: 'Focus', className: 'is-focus', disabled: false },
  { label: 'Disabled', className: undefined, disabled: true },
];

function Buttons() {
  return (
    <Frame id="button" title="Button">
      {variants.map((v) => (
        <Row key={v} label={v}>
          {states.map((s) => (
            <Cell key={s.label} label={s.label}>
              <Button variant={v} className={s.className} disabled={s.disabled}>
                Button
              </Button>
            </Cell>
          ))}
        </Row>
      ))}
      <Row label="Sizes">
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <Cell key={size} label={size}>
            <Button variant="primary" size={size}>
              Button
            </Button>
          </Cell>
        ))}
      </Row>
    </Frame>
  );
}

function Inputs() {
  return (
    <Frame id="input" title="Input & Field">
      <Row label="States">
        <Cell label="Default">
          <Input placeholder="Placeholder" />
        </Cell>
        <Cell label="Hover">
          <Input placeholder="Placeholder" className="is-hover" />
        </Cell>
        <Cell label="Focus">
          <Input defaultValue="Typed value" className="is-focus" />
        </Cell>
        <Cell label="Disabled">
          <Input placeholder="Disabled" disabled />
        </Cell>
      </Row>
      <Row label="Sizes">
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <Cell key={size} label={size}>
            <Input size={size} placeholder={`Size ${size}`} />
          </Cell>
        ))}
      </Row>
      <Row label="Field">
        <Cell label="With description">
          <Field.Root>
            <Field.Label>Email</Field.Label>
            <Input placeholder="you@example.com" />
            <Field.Description>We'll only use this for receipts.</Field.Description>
          </Field.Root>
        </Cell>
        <Cell label="Invalid">
          <Field.Root invalid>
            <Field.Label>Email</Field.Label>
            <Input defaultValue="not-an-email" />
            <Field.Error match>Enter a valid email address.</Field.Error>
          </Field.Root>
        </Cell>
      </Row>
      <Row label="Textarea">
        <Cell label="Default">
          <Textarea placeholder="Tell us a bit about yourself" />
        </Cell>
        <Cell label="Hover">
          <Textarea placeholder="Placeholder" className="is-hover" />
        </Cell>
        <Cell label="Focus">
          <Textarea defaultValue="Typed value" className="is-focus" />
        </Cell>
        <Cell label="Auto-grow">
          <Textarea autoGrow defaultValue="Grows with the text" />
        </Cell>
      </Row>
    </Frame>
  );
}

function Choices() {
  return (
    <Frame id="choice" title="Checkbox, Radio & Switch">
      <Row label="Checkbox">
        <Cell label="Off">
          <Checkbox>Label</Checkbox>
        </Cell>
        <Cell label="Hover">
          <Checkbox className="is-hover">Label</Checkbox>
        </Cell>
        <Cell label="On">
          <Checkbox defaultChecked>Label</Checkbox>
        </Cell>
        <Cell label="Indeterminate">
          <Checkbox indeterminate>Label</Checkbox>
        </Cell>
        <Cell label="Focus">
          <Checkbox defaultChecked className="is-focus">
            Label
          </Checkbox>
        </Cell>
        <Cell label="Disabled">
          <Checkbox disabled defaultChecked>
            Label
          </Checkbox>
        </Cell>
      </Row>
      <Row label="Radio">
        <Cell label="Group">
          <RadioGroup defaultValue="b">
            <Radio value="a">Option A</Radio>
            <Radio value="b">Option B</Radio>
            <Radio value="c" disabled>
              Disabled
            </Radio>
          </RadioGroup>
        </Cell>
        <Cell label="Hover">
          <RadioGroup>
            <Radio value="a" className="is-hover">
              Option
            </Radio>
          </RadioGroup>
        </Cell>
        <Cell label="Focus">
          <RadioGroup defaultValue="a">
            <Radio value="a" className="is-focus">
              Option
            </Radio>
          </RadioGroup>
        </Cell>
      </Row>
      <Row label="Switch">
        <Cell label="Off">
          <Switch>Label</Switch>
        </Cell>
        <Cell label="Hover">
          <Switch className="is-hover">Label</Switch>
        </Cell>
        <Cell label="On">
          <Switch defaultChecked>Label</Switch>
        </Cell>
        <Cell label="Focus">
          <Switch defaultChecked className="is-focus">
            Label
          </Switch>
        </Cell>
        <Cell label="Disabled">
          <Switch disabled>Label</Switch>
        </Cell>
      </Row>
    </Frame>
  );
}

const fruit = [
  { label: 'Apple', value: 'apple' },
  { label: 'Banana', value: 'banana' },
  { label: 'Cherry', value: 'cherry' },
];

function Selects() {
  return (
    <Frame id="select" title="Select">
      <Row label="Trigger">
        <Cell label="Placeholder">
          <Select items={fruit} placeholder="Choose fruit" />
        </Cell>
        <Cell label="With value">
          <Select items={fruit} defaultValue="banana" />
        </Cell>
        <Cell label="With label">
          <Select items={fruit} label="Fruit" defaultValue="apple" />
        </Cell>
        <Cell label="Disabled">
          <Select items={fruit} disabled placeholder="Disabled" />
        </Cell>
      </Row>
      <Row label="Open list">
        <Cell label="Highlighted + selected">
          <div className="ds-popup ds-select-popup sheet-static-popup">
            <div className="ds-list-item ds-select-item">Apple</div>
            <div className="ds-list-item ds-select-item" data-highlighted="">
              Banana
              <span className="ds-select-item-indicator">
                <CheckIcon />
              </span>
            </div>
            <div className="ds-list-item ds-select-item">Cherry</div>
            <div className="ds-list-item ds-select-item" data-disabled="">
              Durian (disabled)
            </div>
          </div>
        </Cell>
      </Row>
    </Frame>
  );
}

function Overlays() {
  return (
    <Frame id="overlay" title="Menu, Popover & Tooltip" note="Static drawings of the open state, using the real classes.">
      <Row label="Menu">
        <Cell label="Open">
          <div className="ds-popup ds-menu sheet-static-popup">
            <div className="ds-list-label">Actions</div>
            <div className="ds-list-item">Rename</div>
            <div className="ds-list-item" data-highlighted="">
              Duplicate
            </div>
            <div className="ds-list-item" data-disabled="">
              Move (disabled)
            </div>
            <div className="ds-list-separator" />
            <div className="ds-list-item">Delete</div>
          </div>
        </Cell>
      </Row>
      <Row label="Popover">
        <Cell label="Open">
          <div className="ds-popup ds-popover sheet-static-popup">
            <p className="ds-popover-title">Notifications</p>
            <p className="ds-popover-description">You are all caught up. New activity will show here.</p>
          </div>
        </Cell>
      </Row>
      <Row label="Tooltip">
        <Cell label="Open">
          <div className="ds-popup ds-tooltip sheet-static-popup">Copy to clipboard</div>
        </Cell>
      </Row>
    </Frame>
  );
}

function Dialogs() {
  return (
    <Frame id="dialog" title="Dialog">
      <Row label="Open">
        <div className="sheet-dialog-stage">
          <div className="ds-dialog" data-size="md">
            <h2 className="ds-dialog-title">Delete project?</h2>
            <p className="ds-dialog-description">
              This removes the project and its files for everyone. You can't undo this.
            </p>
            <div className="ds-dialog-footer">
              <Button>Cancel</Button>
              <Button variant="danger">Delete</Button>
            </div>
            <CloseButton className="ds-dialog-close" />
          </div>
        </div>
      </Row>
    </Frame>
  );
}

function TabsAndAccordion() {
  return (
    <Frame id="disclosure" title="Tabs & Accordion">
      <Row label="Tabs">
        <Cell label="Second tab hovered">
          <Tabs.Root defaultValue="overview" className="sheet-wide">
            <Tabs.List>
              <Tabs.Tab value="overview">Overview</Tabs.Tab>
              <Tabs.Tab value="activity" className="is-hover">
                Activity
              </Tabs.Tab>
              <Tabs.Tab value="settings">Settings</Tabs.Tab>
              <Tabs.Tab value="billing" disabled>
                Billing
              </Tabs.Tab>
            </Tabs.List>
          </Tabs.Root>
        </Cell>
      </Row>
      <Row label="Accordion">
        <Cell label="First item open">
          <Accordion.Root defaultValue={['a']} className="sheet-wide">
            <Accordion.Item value="a">
              <Accordion.Trigger>What is included?</Accordion.Trigger>
              <Accordion.Panel>Everything in the starter plan, plus priority support.</Accordion.Panel>
            </Accordion.Item>
            <Accordion.Item value="b">
              <Accordion.Trigger className="is-hover">Can I cancel any time?</Accordion.Trigger>
              <Accordion.Panel>Yes.</Accordion.Panel>
            </Accordion.Item>
          </Accordion.Root>
        </Cell>
      </Row>
    </Frame>
  );
}

function Feedback() {
  const types = [
    { type: 'info', title: 'Update available', description: 'Restart to get the latest version.' },
    { type: 'success', title: 'Saved', description: 'Your changes are live.' },
    { type: 'warning', title: 'Storage almost full', description: '92% of 10 GB used.' },
    { type: 'error', title: 'Upload failed', description: 'Check your connection and retry.' },
  ];
  return (
    <Frame id="feedback" title="Toast & Avatar">
      <Row label="Toast">
        <div className="sheet-stack">
          {types.map((t) => (
            <div key={t.type} className="ds-toast is-static" data-type={t.type}>
              <div className="ds-toast-content">
                <ToastIcon type={t.type} />
                <div className="ds-toast-text">
                  <p className="ds-toast-title">{t.title}</p>
                  <p className="ds-toast-description">{t.description}</p>
                </div>
                <button className="ds-toast-close" aria-label="Dismiss">
                  <XIcon />
                </button>
              </div>
            </div>
          ))}
        </div>
      </Row>
      <Row label="Avatar">
        {(['sm', 'md', 'lg', 'xl', '2xl'] as const).map((size) => (
          <Cell key={size} label={size}>
            <Avatar fallback="AB" size={size} />
          </Cell>
        ))}
      </Row>
      <Row label="Avatar · arch">
        {(['sm', 'md', 'lg', 'xl', '2xl'] as const).map((size) => (
          <Cell key={size} label={size}>
            <Avatar fallback="LL" size={size} shape="arch" />
          </Cell>
        ))}
      </Row>
    </Frame>
  );
}

/* ── Hireup patterns ───────────────────────────────────────────────── */

const NavCal = () => <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>;

function Patterns() {
  return (
    <Frame id="patterns" title="Hireup patterns" note="From the Dashboard In-Life design. Content cards are flat; only stats are raised.">
      <Row label="Tag">
        {(['success', 'danger', 'neutral', 'accent'] as const).map((tone) => (
          <Cell key={tone} label={tone}>
            <Tag tone={tone}>{tone === 'success' ? 'Quick Job' : tone === 'danger' ? 'Cancellation' : tone === 'neutral' ? 'Pending' : 'New'}</Tag>
          </Cell>
        ))}
      </Row>
      <Row label="ActionLink">
        <Cell label="default"><ActionLink>See booking</ActionLink></Cell>
        <Cell label="hover"><ActionLink className="is-hover">See booking</ActionLink></Cell>
        <Cell label="focus"><ActionLink className="is-focus">See booking</ActionLink></Cell>
        <Cell label="no arrow"><ActionLink arrow={false}>Dismiss</ActionLink></Cell>
        <Cell label="disabled"><ActionLink disabled>Submit</ActionLink></Cell>
      </Row>
      <Row label="IconBadge">
        {(['accent', 'danger', 'success'] as const).map((tone) => (
          <Cell key={tone} label={tone}>
            <IconBadge tone={tone}><NavCal /></IconBadge>
          </Cell>
        ))}
      </Row>
      <Row label="IconToggle">
        <Cell label="off"><IconToggle aria-label="It went well"><CheckIcon /></IconToggle></Cell>
        <Cell label="hover"><IconToggle aria-label="It went well" className="is-hover"><CheckIcon /></IconToggle></Cell>
        <Cell label="on"><IconToggle aria-label="It went well" defaultPressed><CheckIcon /></IconToggle></Cell>
      </Row>
      <Row label="PillToggleGroup">
        <PillToggleGroup aria-label="Who can see your notes" defaultValue="private" items={[{ value: 'private', label: 'Private' }, { value: 'team', label: 'Shared with team' }]} />
        <PillToggleGroup variant="filter" aria-label="Who can see this" defaultValue="me" items={[{ value: 'me', label: 'Just me' }, { value: 'team', label: 'My team' }]} />
      </Row>
      <Row label="Pill">
        <PillGroup aria-label="Pill states">
          <Pill>Personal care</Pill>
          <Pill className="is-hover">Hover</Pill>
          <Pill defaultPressed>On</Pill>
          <Pill variant="filter">Filter</Pill>
          <Pill variant="filter" defaultPressed>Filter on</Pill>
          <Pill disabled>Disabled</Pill>
        </PillGroup>
      </Row>
      <Row label="RemovablePill">
        <PillGroup aria-label="Selected">
          <RemovablePill onRemove={() => {}}>Showering</RemovablePill>
          <RemovablePill className="is-hover" onRemove={() => {}}>Hover</RemovablePill>
        </PillGroup>
      </Row>
      <Row label="CloseButton">
        <CloseButton />
        <CloseButton className="is-hover" />
      </Row>
      <Row label="EmptyState">
        <EmptyState icon={<XIcon />} title="No sessions booked yet" description="When you book a support worker, your sessions will show up here." action={<ActionLink>Find support workers</ActionLink>} />
        <EmptyState title="Help clients get to know you" description="Write a short bio." action={<ActionLink>Write your bio</ActionLink>} />
      </Row>
      <Row label="StepList">
        <StepList items={[{ icon: <CheckIcon />, title: '15 minute', description: 'Meet & Greet' }, { icon: <CheckIcon />, title: 'Video call', description: 'Link sent once you both pick a time' }]} />
        <StepList variant="numbered" items={[{ title: 'Send your request', description: 'Workers who fit will see it' }, { title: 'Hear back', description: 'Usually within a day' }]} />
      </Row>
      <Row label="Checklist">
        <Checklist items={[{ label: 'Add your profile photo', done: true }, { label: 'Write a short bio' }, { label: 'Upload verified documents' }]} />
      </Row>
      <Row label="Card">
        <div className="sheet-stack">
          {(['flat', 'raised', 'pending', 'tint'] as const).map((variant) => (
            <Card key={variant} variant={variant}>Card · {variant}</Card>
          ))}
        </div>
      </Row>
      <Row label="ListGroup">
        <div className="sheet-stack">
          <ListGroup>
            <ListRow leading={<IconBadge><NavCal /></IconBadge>} tag={<Tag>Quick Job</Tag>} title="Earn $102.62 on Thursday" description="Community access · 1pm – 3pm · 2.1 km away" action={<ActionLink>View request</ActionLink>} />
            <ListRow leading={<IconBadge tone="danger"><NavCal /></IconBadge>} tag={<Tag tone="danger">Cancellation</Tag>} title="Tom W. has cancelled your booking." description="Tuesday 24th, 3-5pm." action={<ActionLink arrow={false}>Dismiss</ActionLink>} />
          </ListGroup>
        </div>
      </Row>
      <Row label="BookingCard">
        <div className="sheet-stack">
          <BookingCard featured initials="DA" when="Every Tuesday, 10:00am - 12:00pm" title="Weekly outing with David" detail="123 Some St, Redfern" action={<ActionLink>See booking</ActionLink>} />
          <BookingCard initials="LL" when="9:00am – 11:30am · Marrickville" title="Leila L — Help getting ready for a new job" action={<ActionLink>See booking</ActionLink>} />
          <BookingCard pending initials="OR" when="3:00pm – 5:00pm · Bondi Junction" title="Omar R — Social afternoon" action={<ActionLink>See booking</ActionLink>} />
        </div>
      </Row>
      <Row label="StatBar">
        <div className="sheet-stack">
          <StatBar items={[{ caption: 'Confirmed this week', value: '$435.55', action: <ActionLink>View invoices</ActionLink> }, { caption: 'You could earn up to', value: '+$337.20', action: <ActionLink>Fill 3 open gaps</ActionLink> }]} />
        </div>
      </Row>
      <Row label="StatTile">
        <div className="sheet-stack">
          <StatTiles>
            <StatTile tone="success" value={5} label="Confirmed sessions" hint="Confirmed this week." />
            <StatTile tone="pending" value={1} label="Pending session" hint="Waiting for the client." />
            <StatTile tone="accent" value={1} label="Gap to fill" hint="Free time with open requests." />
          </StatTiles>
        </div>
      </Row>
      <Row label="Callout">
        <div className="sheet-stack">
          <Callout title="Earn up to $205.24 on Friday afternoon" description="You're free 1pm – 5pm, and 3 clients near Marrickville need support then." action={<ActionLink>Fill this gap</ActionLink>} />
        </div>
      </Row>
      <Row label="DateBadge">
        <Cell label="today"><DateBadge weekday="Tue" day={24} today /></Cell>
        <Cell label="default"><DateBadge weekday="Wed" day={25} /></Cell>
      </Row>
      <Row label="Timeline">
        <div className="sheet-stack">
          <Timeline.Root>
            <Timeline.Day weekday="Wed" day={25} label="Tomorrow">
              <BookingCard initials="OR" when="1:00pm – 4:00pm · Bondi Junction" title="Omar R — Weekly hangout" action={<ActionLink>See booking</ActionLink>} />
            </Timeline.Day>
          </Timeline.Root>
        </div>
      </Row>
      <Row label="NavRail">
        <NavRail
          value="explore"
          items={[
            { id: 'home', label: 'Home', icon: <NavHomeIcon />, dot: true },
            { id: 'bookings', label: 'Bookings', icon: <NavBookingsIcon /> },
            { id: 'explore', label: 'Explore', icon: <NavExploreIcon /> },
            { id: 'profile', label: 'My Profile', icon: <NavProfileIcon /> },
            { id: 'clients', label: 'Clients', icon: <NavClientsIcon /> },
            { id: 'messages', label: 'Messages', icon: <NavMessagesIcon /> },
          ]}
        />
      </Row>
    </Frame>
  );
}

function StickerSheet() {
  return (
    <main className="sheet">
      <header className="sheet-title">
        <h1>{config.name} — Sticker Sheet</h1>
        <p>
          Theme: <strong>{theme}</strong> ·{' '}
          <a href={theme === 'dark' ? '?' : '?theme=dark'}>switch to {theme === 'dark' ? 'light' : 'dark'}</a>
        </p>
      </header>
      <div className="sheet-columns">
        <div className="sheet-column">
          <ColorTokens />
          <TypeTokens />
          <ShapeTokens />
        </div>
        <div className="sheet-column">
          <Buttons />
          <Inputs />
          <Choices />
          <Selects />
        </div>
        <div className="sheet-column">
          <Overlays />
          <Dialogs />
          <TabsAndAccordion />
          <Feedback />
        </div>
        <div className="sheet-column">
          <Patterns />
        </div>
      </div>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StickerSheet />
  </StrictMode>,
);
