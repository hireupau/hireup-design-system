/*
 * Every call to action in the prototypes opens one of these side panels.
 * Pages call usePanel().open({ type, id }) and render <PanelHost /> as the
 * AppShell's panel. Content is prototype content, written to be realistic.
 */
import { createContext, useContext, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import {
  ActionLink,
  Avatar,
  Button,
  Checkbox,
  Chip,
  ChipGroup,
  Field,
  IconList,
  Input,
  KeyValueList,
  LabelledText,
  ListGroup,
  ListRow,
  ProfileHeader,
  ProgressBar,
  Select,
  SidePanel,
  StatusNote,
  Switch,
  Tag,
  useToast,
  Textarea,
} from '../index';
import { ClientProfile, M, type Named } from './inlife-clients';
import { BrandMark, I, PEOPLE, setParams, useUrl } from './shared';

/* ── Panel state ─────────────────────────────────────────────────────── */

export type PanelSpec = { type: string; id?: string };
type PanelApi = {
  panel: PanelSpec | null;
  open: (p: PanelSpec) => void;
  close: () => void;
  /** True on the Messages page, where you're already in the conversation, so panels leave out "Message" actions. */
  inMessages?: boolean;
};
const PanelContext = createContext<PanelApi>({
  panel: null,
  open: () => {},
  close: () => {},
});
export const usePanel = () => useContext(PanelContext);

/** The open panel lives in the URL (?panel=booking&id=david), so every panel has its own link. */
function panelFromUrl(): PanelSpec | null {
  const q = new URLSearchParams(location.search);
  const type = q.get('panel');
  return type ? { type, id: q.get('id') ?? undefined } : null;
}

export function PanelProvider({ children, initial = null, inMessages = false }: { children: ReactNode; initial?: PanelSpec | null; inMessages?: boolean }) {
  const [panel, setPanel] = useState<PanelSpec | null>(() => panelFromUrl() ?? initial);
  const open = (p: PanelSpec | null) => {
    setPanel(p);
    setParams({ panel: p?.type ?? null, id: p?.id ?? null, profile: null });
  };
  return <PanelContext.Provider value={{ panel, open, close: () => open(null), inMessages }}>{children}</PanelContext.Provider>;
}

/** Renders the open panel, or `fallback` (a panel that always shows, such as the profile summary) when none is open. */
export function PanelHost({ fallback }: { fallback?: ReactNode }) {
  const { panel } = usePanel();
  // Keep showing the last panel after it closes, so AppShell can slide it out.
  const last = useRef(panel);
  if (panel) last.current = panel;
  const spec = panel ?? (fallback ? null : last.current);
  if (!spec) return fallback ?? null;
  const Body = PANELS[spec.type];
  return Body ? <Body id={spec.id} key={`${spec.type}-${spec.id ?? ''}`} /> : null;
}

/* ── Shared bits ─────────────────────────────────────────────────────── */

/** Where a panel's `Actions` render: a bar stuck to the bottom of the panel. */
const FooterContext = createContext<HTMLElement | null>(null);

function Panel({ label, children }: { label: string; children: ReactNode }) {
  const { close } = usePanel();
  const [footer, setFooter] = useState<HTMLDivElement | null>(null);
  return (
    <SidePanel.Root label={label} onClose={close}>
      <FooterContext.Provider value={footer}>{children}</FooterContext.Provider>
      <div ref={setFooter} className="ds-side-panel-footer" />
    </SidePanel.Root>
  );
}

function Title({ children, meta }: { children: ReactNode; meta?: ReactNode }) {
  return (
    <div className="pg-panel-head">
      <h2 className="pg-panel-title">{children}</h2>
      {meta && <p className="pg-label">{meta}</p>}
    </div>
  );
}

/** The panel's main buttons. Inside a `Panel` they sit in a sticky bar at the bottom, so they're always in reach. */
function Actions({ children }: { children: ReactNode }) {
  const footer = useContext(FooterContext);
  return footer ? createPortal(<div className="ds-side-panel-actions">{children}</div>, footer) : <div className="pg-panel-actions">{children}</div>;
}

/** A primary action that confirms with a toast and closes the panel. */
function Confirm({ children, toast, disabled, variant = 'primary' }: { children: ReactNode; toast: { title: string; description?: string }; disabled?: boolean; variant?: 'primary' | 'secondary' }) {
  const { close } = usePanel();
  const toasts = useToast();
  return (
    <Button
      variant={variant}
      disabled={disabled}
      onClick={() => {
        toasts.add({ ...toast, type: 'success' } as never);
        close();
      }}
    >
      {children}
    </Button>
  );
}

const TIMES = Array.from({ length: 14 }, (_, i) => {
  const h = 7 + i;
  return {
    value: String(h),
    label: `${((h + 11) % 12) + 1}:00${h < 12 ? 'am' : 'pm'}`,
  };
});

/* ── Bookings ────────────────────────────────────────────────────────── */

export interface Booking {
  id: string;
  client: string;
  fullName: string;
  initials: string;
  photo?: string;
  title: string;
  when: string;
  where: string;
  pay: string;
  confirmed: boolean;
  feeling?: string;
  checklist: { icon: ReactNode; label: string }[];
  about: string[];
  plan?: { label: string; text: string }[];
}

export const BOOKINGS: Record<string, Booking> = {
  david: {
    id: 'david',
    client: 'David',
    fullName: 'David M',
    initials: 'DA',
    photo: `${PEOPLE}david.png`,
    title: 'Weekly outing with David',
    when: 'Today 10:00am — 12:00pm',
    where: '123 Some St, Redfern',
    pay: '$95.76',
    confirmed: true,
    feeling: 'Feeling tired, but still keen to go outside for a short time.',
    checklist: [
      { icon: <I.tick />, label: 'Confirmed by David' },
      { icon: <I.warning />, label: 'Manual handling needed for this booking' },
      {
        icon: <I.cloud />,
        label: 'Rain expected, so bring a jacket for David',
      },
    ],
    about: [
      'David loves getting out of the house on Tuesdays.',
      'Most weeks we head to Sydney Park or the cafés on King St. He’ll usually tell me where he feels like going.',
      'This week he said he’s keen to visit the record shop on Enmore Rd.',
    ],
    plan: [
      {
        label: 'Mobility',
        text: 'He uses a power wheelchair and can transfer with one person’s help.',
      },
      {
        label: 'Communication',
        text: 'Let David choose the plan for the day. David can tire after an hour. If he goes quiet, ask whether he’d like a break.',
      },
      {
        label: 'Safety critical details',
        text: 'Triggered by loud noises. He doesn’t like to be rushed.',
      },
    ],
  },
  leilaMon: {
    id: 'leilaMon',
    client: 'Leila',
    fullName: 'Leila L',
    initials: 'LL',
    photo: `${PEOPLE}leila.png`,
    title: 'Weekly outing with Leila',
    when: 'Monday 10:00am — 2:00pm',
    where: 'Marrickville',
    pay: '$205.24',
    confirmed: true,
    checklist: [
      { icon: <I.tick />, label: 'Confirmed by Leila' },
      { icon: <I.meal />, label: 'Lunch out, so bring Leila’s lunch card' },
    ],
    about: ['Leila likes to plan the week on Mondays, then head to the library and do the food shop.'],
  },
  leila: {
    id: 'leila',
    client: 'Leila',
    fullName: 'Leila L',
    initials: 'LL',
    photo: `${PEOPLE}leila.png`,
    title: 'Help getting ready for a new job',
    when: 'Wednesday 9:00am — 11:30am',
    where: 'Marrickville',
    pay: '$128.28',
    confirmed: true,
    feeling: 'A bit nervous about Monday, but excited to start.',
    checklist: [
      { icon: <I.tick />, label: 'Confirmed by Leila' },
      { icon: <I.file />, label: 'Bring a printed copy of her rostered hours' },
    ],
    about: ['Leila starts work at a café in Newtown next Monday.', 'Practise the bus trip there together, then go over her first-day checklist.'],
  },
  omar: {
    id: 'omar',
    client: 'Omar',
    fullName: 'Omar R',
    initials: 'OR',
    photo: `${PEOPLE}omar.png`,
    title: 'Weekly hangout with Omar',
    when: 'Wednesday 1:00pm — 4:00pm',
    where: 'Bondi Junction',
    pay: '$153.93',
    confirmed: true,
    checklist: [
      { icon: <I.tick />, label: 'Confirmed by Omar' },
      { icon: <I.warning />, label: 'Manual handling needed for this booking' },
    ],
    about: ['Omar wants to try the new climbing gym in Bondi Junction. Book an accessible session before you go.'],
  },
  luke: {
    id: 'luke',
    client: 'Luke',
    fullName: 'Luke C',
    initials: 'LC',
    photo: `${PEOPLE}luke.png`,
    title: 'Weekly hangout with Luke',
    when: 'Thursday 10:00am — 12:30pm',
    where: 'Marrickville',
    pay: '$128.28',
    confirmed: true,
    checklist: [{ icon: <I.tick />, label: 'Confirmed by Luke' }],
    about: ['Luke usually picks a footy game to watch at the pub, then you walk back along the canal.'],
  },
  omar2: {
    id: 'omar2',
    client: 'Omar',
    fullName: 'Omar R',
    initials: 'OR',
    photo: `${PEOPLE}omar-2.png`,
    title: 'Social afternoon with Omar',
    when: 'Thursday 3:00pm — 5:00pm',
    where: 'Bondi Junction',
    pay: '$102.62',
    confirmed: false,
    checklist: [{ icon: <I.circle />, label: 'Waiting for Omar to confirm' }],
    about: ['Omar asked for an extra afternoon this week to catch up with friends at the beach.'],
  },
  oliver: {
    id: 'oliver',
    client: 'Oliver',
    fullName: 'Oliver B',
    initials: 'OB',
    photo: `${PEOPLE}oliver.png`,
    title: 'Weekly hangout with Oliver',
    when: 'Friday 9:00am — 11:00am',
    where: 'Marrickville',
    pay: '$102.62',
    confirmed: true,
    checklist: [
      { icon: <I.tick />, label: 'Confirmed by Oliver' },
      { icon: <I.cloud />, label: 'Hot day, so bring water and sunscreen' },
    ],
    about: ['Oliver wants to practise ordering at the café, then visit his grandma.'],
  },
  jackson: {
    id: 'jackson',
    client: 'Jackson',
    fullName: 'Jackson G',
    initials: 'JG',
    title: 'Weekly outing with Jackson',
    when: 'Monday 3:30pm — 5:00pm',
    where: 'Dulwich Hill',
    pay: '$76.97',
    confirmed: true,
    checklist: [{ icon: <I.tick />, label: 'Confirmed by Jackson' }],
    about: ['Jackson likes a walk to the park and an afternoon snack on the way home.'],
  },
};

const MALE_CLIENTS = ['David', 'Omar', 'Luke', 'Oliver', 'Jackson'];

/** The booking's client as a full profile, for the "View profile" sheet. Null when there's no photo to show. */
function bookingClient(b: Booking): Named | null {
  if (!b.photo) return null;
  return M({
    id: b.id,
    name: `${b.fullName}.`,
    photo: b.photo.replace(PEOPLE, '').replace(/\.png$/, ''),
    suburb: b.where.split(',').pop()!.trim(),
    lat: 0,
    lng: 0,
    gender: MALE_CLIENTS.includes(b.client) ? 'Male' : 'Female',
  });
}

function BookingPanel({ id }: { id?: string }) {
  const { open, inMessages } = usePanel();
  const b = BOOKINGS[id ?? 'david'];
  const client = bookingClient(b);
  const url = useUrl();
  const profileOpen = url.has('profile');
  const setProfileOpen = (on: boolean) => url.set({ profile: on ? '1' : null });
  const viewProfile = () => (client ? setProfileOpen(true) : open({ type: 'client', id: b.id }));
  return (
    <Panel label={`Booking: ${b.title}`}>
      {profileOpen && client && <ClientProfile client={client} onClose={() => setProfileOpen(false)} />}
      <SidePanel.Section>
        <ProfileHeader
          photo={b.photo}
          initials={b.initials}
          title={b.title}
          meta={[b.when, b.where]}
          actions={
            inMessages ? undefined : (
              <>
                <ActionLink arrow={false} onClick={() => open({ type: 'message', id: b.id })}>
                  Message {b.client} <I.chat size={16} />
                </ActionLink>
                <ActionLink arrow={false} onClick={viewProfile}>
                  View profile <I.file size={16} />
                </ActionLink>
              </>
            )
          }
        >
          <KeyValueList variant="boxed" items={[{ label: 'Pay estimate', value: b.pay }]} />
        </ProfileHeader>
      </SidePanel.Section>
      {b.feeling && (
        <SidePanel.Section title={`How ${b.client} is feeling today`} meta="Last updated Oct 23 2026, 5:41pm">
          <StatusNote icon={<I.face />} label={`Update from ${b.client}`}>
            {b.feeling}
          </StatusNote>
        </SidePanel.Section>
      )}
      <SidePanel.Section title="Before you go">
        <IconList items={b.checklist} />
      </SidePanel.Section>
      <SidePanel.Section tag={<Tag tone="muted">Private</Tag>} title="About this booking" meta="From your session notes">
        <div className="pg-panel-text">
          {b.about.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </SidePanel.Section>
      {b.plan && (
        <SidePanel.Section
          tag={<Tag tone="muted">Shared with team</Tag>}
          title="Behaviour Support Plan Overview"
          meta={
            <>
              From his Psychologist
              <br />
              Last updated Oct 28 2026, 2:41pm
            </>
          }
        >
          {b.plan.map((p) => (
            <LabelledText key={p.label} label={p.label}>
              {p.text}
            </LabelledText>
          ))}
        </SidePanel.Section>
      )}
      <Actions>
        {b.confirmed ? (
          <Button variant="primary" onClick={() => window.open(`https://maps.google.com/?q=${encodeURIComponent(b.where)}`, '_blank', 'noopener')}>
            Get directions
          </Button>
        ) : (
          <Confirm
            toast={{
              title: 'Reminder sent',
              description: `We’ll let you know when ${b.client} confirms.`,
            }}
          >
            Remind {b.client} to confirm
          </Confirm>
        )}
        {inMessages ? (
          <Button variant="secondary" onClick={viewProfile}>
            View profile
          </Button>
        ) : (
          <Button variant="secondary" onClick={() => open({ type: 'message', id: b.id })}>
            Message
          </Button>
        )}
      </Actions>
    </Panel>
  );
}

function MessagePanel({ id }: { id?: string }) {
  const b = BOOKINGS[id ?? 'david'];
  const toasts = useToast();
  const [draft, setDraft] = useState('');
  const [thread, setThread] = useState([
    {
      me: false,
      text: `Hi Jessica, can we start 15 minutes later this week?`,
      time: 'Mon 6:12pm',
    },
    { me: true, text: 'No problem at all. See you then!', time: 'Mon 6:20pm' },
  ]);
  return (
    <Panel label={`Message ${b.client}`}>
      <SidePanel.Section>
        <div className="pg-panel-person">
          <Avatar src={b.photo} fallback={b.initials} alt="" size="lg" shape="arch" />
          <Title meta={b.title}>{b.fullName}</Title>
        </div>
      </SidePanel.Section>
      <SidePanel.Section title="Messages">
        <ol className="pg-thread">
          {thread.map((m, i) => (
            <li key={i} data-me={m.me || undefined} className="pg-bubble">
              <p>{m.text}</p>
              <span className="pg-bubble-time">{m.time}</span>
            </li>
          ))}
        </ol>
        <form
          className="pg-compose"
          onSubmit={(e) => {
            e.preventDefault();
            if (!draft.trim()) return;
            setThread((t) => [...t, { me: true, text: draft.trim(), time: 'Just now' }]);
            setDraft('');
            toasts.add({
              title: 'Message sent',
              description: `${b.client} will see it in the Hireup app.`,
              type: 'success',
            } as never);
          }}
        >
          <label className="ds-visually-hidden" htmlFor="message-draft">
            Message {b.client}
          </label>
          <Textarea id="message-draft" rows={3} placeholder={`Write to ${b.client}…`} value={draft} onChange={(e) => setDraft(e.target.value)} />
          <Button type="submit" variant="primary" size="sm" disabled={!draft.trim()}>
            Send
          </Button>
        </form>
      </SidePanel.Section>
    </Panel>
  );
}

function ClientPanel({ id }: { id?: string }) {
  const { open } = usePanel();
  const b = BOOKINGS[id ?? 'david'];
  return (
    <Panel label={`${b.fullName}'s profile`}>
      <SidePanel.Section>
        <ProfileHeader photo={b.photo} initials={b.initials} title={b.fullName} meta={['Hireup client since March 2024', b.where]} tags={<Tag tone="muted">12 bookings with you</Tag>} />
      </SidePanel.Section>
      <SidePanel.Section title={`About ${b.client}`}>
        <div className="pg-panel-text">
          <p>{b.about[0]}</p>
        </div>
      </SidePanel.Section>
      <SidePanel.Section title="What matters to them">
        <ChipGroup>
          <Chip icon={<I.community />}>Getting out and about</Chip>
          <Chip icon={<I.heart />}>Being listened to</Chip>
          <Chip icon={<I.smile />}>A good laugh</Chip>
        </ChipGroup>
      </SidePanel.Section>
      <SidePanel.Section title="Your bookings">
        <KeyValueList
          variant="strong"
          items={[
            { label: 'Next', value: b.when },
            { label: 'Usual time', value: 'Weekly' },
          ]}
        />
        <ActionLink onClick={() => open({ type: 'booking', id: b.id })}>See next booking</ActionLink>
      </SidePanel.Section>
    </Panel>
  );
}

/* ── Earnings ────────────────────────────────────────────────────────── */

function InvoicesPanel() {
  const toasts = useToast();
  const rows = [
    { week: '16 – 22 Nov', amount: '$512.12', status: 'Paid' },
    { week: '9 – 15 Nov', amount: '$487.90', status: 'Paid' },
    { week: '2 – 8 Nov', amount: '$530.31', status: 'Paid' },
  ];
  return (
    <Panel label="Invoices">
      <SidePanel.Section>
        <Title meta="Hireup sends your invoices to clients every Monday.">Invoices</Title>
        <KeyValueList
          variant="boxed"
          items={[
            { label: 'Confirmed this week', value: '$435.55' },
            { label: 'Sessions', value: '5' },
            { label: 'Paid on', value: 'Thu 3 Dec' },
          ]}
        />
      </SidePanel.Section>
      <SidePanel.Section title="Past invoices">
        <ul className="pg-rows">
          {rows.map((r) => (
            <li key={r.week} className="pg-row">
              <div>
                <p className="pg-row-title">{r.week}</p>
                <p className="pg-label">{r.amount}</p>
              </div>
              <Tag>{r.status}</Tag>
              <ActionLink
                arrow={false}
                onClick={() =>
                  toasts.add({
                    title: 'Invoice downloaded',
                    description: `${r.week} · ${r.amount}`,
                    type: 'success',
                  } as never)
                }
              >
                Download
              </ActionLink>
            </li>
          ))}
        </ul>
      </SidePanel.Section>
      <SidePanel.Section title="Questions about pay?">
        <IconList
          items={[
            {
              icon: <I.checkCircle />,
              label: 'Your hours are paid at your level rate, $51.31/hr.',
            },
            {
              icon: <I.calendarX />,
              label: 'Short-notice cancellations can still be paid. They show on your next invoice.',
            },
          ]}
        />
      </SidePanel.Section>
    </Panel>
  );
}

const GAPS = [
  { id: 'fri', when: 'Friday 1:00pm – 5:00pm', pay: '$205.24', matches: 3 },
  { id: 'wed', when: 'Wednesday 11:30am – 1:00pm', pay: '$76.97', matches: 1 },
  { id: 'thu', when: 'Thursday 2:00pm – 3:00pm', pay: '$54.99', matches: 2 },
];

function GapsPanel() {
  const { open } = usePanel();
  return (
    <Panel label="Open gaps">
      <SidePanel.Section>
        <Title meta="Free time in your availability where clients near you need support.">Fill 3 open gaps</Title>
        <KeyValueList variant="boxed" items={[{ label: 'You could earn up to', value: '+$337.20' }]} />
      </SidePanel.Section>
      <SidePanel.Section title="This week">
        <ul className="pg-rows">
          {GAPS.map((g) => (
            <li key={g.id} className="pg-row">
              <div>
                <p className="pg-row-title">{g.when}</p>
                <p className="pg-label">
                  Up to {g.pay} · {g.matches} {g.matches === 1 ? 'client' : 'clients'} nearby
                </p>
              </div>
              <ActionLink onClick={() => open({ type: 'gap', id: g.id })}>View</ActionLink>
            </li>
          ))}
        </ul>
      </SidePanel.Section>
    </Panel>
  );
}

function LevelPanel() {
  return (
    <Panel label="Your level">
      <SidePanel.Section>
        <Title meta="Levels recognise your experience. Each level raises your rate.">Progress to Level 3</Title>
        <ProgressBar value={72} label="Progress to Level 3" />
        <KeyValueList
          variant="boxed"
          items={[
            { label: 'Level 2 (now)', value: '$51.31/hr' },
            { label: 'Level 3', value: '$54.20/hr' },
          ]}
        />
      </SidePanel.Section>
      <SidePanel.Section title="What you need">
        <IconList
          tone="strong"
          items={[
            {
              icon: <I.checkCircle />,
              label: '300 hours of support (you have 381)',
            },
            { icon: <I.checkCircle />, label: 'Average rating of 4.5 or more' },
            {
              icon: <I.circle />,
              label: 'Complete the Level 3 training module (2 of 3 parts done)',
            },
            {
              icon: <I.circle />,
              label: 'Upload your renewed CPR certificate',
            },
          ]}
        />
      </SidePanel.Section>
      <SidePanel.Section>
        <Button variant="primary">Continue training</Button>
      </SidePanel.Section>
    </Panel>
  );
}

/* ── Compliance ──────────────────────────────────────────────────────── */

function RenewalPanel() {
  const [confirmed, setConfirmed] = useState(false);
  return (
    <Panel label="Upload CPR renewal">
      <SidePanel.Section>
        <Title meta="Clients can only book you while your First Aid and CPR is current.">Upload your CPR renewal</Title>
        <KeyValueList
          variant="boxed"
          items={[
            { label: 'Current certificate', value: 'First Aid and CPR' },
            { label: 'Expires', value: '16 Dec 2026' },
          ]}
        />
      </SidePanel.Section>
      <SidePanel.Section title="Your new certificate">
        <Field.Root>
          <Field.Label>Certificate file</Field.Label>
          <Input type="file" accept=".pdf,.jpg,.png" />
          <Field.Description>PDF, JPG or PNG, up to 10 MB.</Field.Description>
        </Field.Root>
        <Field.Root>
          <Field.Label>Date completed</Field.Label>
          <Input type="date" defaultValue="2026-11-14" />
        </Field.Root>
        <Checkbox checked={confirmed} onCheckedChange={setConfirmed}>
          This certificate is current and in my name
        </Checkbox>
        <Actions>
          <Confirm
            disabled={!confirmed}
            toast={{
              title: 'Certificate uploaded',
              description: 'We’ll check it within 1 business day.',
            }}
          >
            Upload certificate
          </Confirm>
        </Actions>
      </SidePanel.Section>
      <SidePanel.Section title="Need to renew?">
        <IconList
          items={[
            {
              icon: <I.calendar />,
              label: 'CPR refreshers take about 3 hours and run most weekends.',
            },
          ]}
        />
        <ActionLink>Find a course near you</ActionLink>
      </SidePanel.Section>
    </Panel>
  );
}

function LicencePanel() {
  return (
    <Panel label="Add your driver's licence">
      <SidePanel.Section>
        <Title meta="Workers with a driver’s licence book 40% more jobs in Marrickville.">Add your driver’s licence</Title>
        <IconList
          tone="strong"
          items={[
            {
              icon: <I.checkCircle />,
              label: 'Show up for transport and community access jobs',
            },
            {
              icon: <I.checkCircle />,
              label: 'Get a “Safe Driver” badge on your profile once verified',
            },
          ]}
        />
      </SidePanel.Section>
      <SidePanel.Section title="Licence details">
        <Field.Root>
          <Field.Label>Licence number</Field.Label>
          <Input placeholder="12345678" inputMode="numeric" />
        </Field.Root>
        <Select label="State" defaultValue="NSW" items={['NSW', 'ACT', 'VIC', 'QLD', 'SA', 'WA', 'TAS', 'NT'].map((s) => ({ label: s, value: s }))} />
        <Field.Root>
          <Field.Label>Expiry date</Field.Label>
          <Input type="date" />
        </Field.Root>
        <Field.Root>
          <Field.Label>Photo of the front of your licence</Field.Label>
          <Input type="file" accept=".jpg,.png,.pdf" />
          <Field.Description>We only use this to check your licence.</Field.Description>
        </Field.Root>
      </SidePanel.Section>
      <SidePanel.Section title="Driving for clients">
        <Checkbox defaultChecked>I have a car I can use for support</Checkbox>
        <Switch defaultChecked>Show me transport jobs</Switch>
        <Actions>
          <Confirm
            toast={{
              title: 'Licence added',
              description: 'We’ll verify it within 1 business day.',
            }}
          >
            Add licence
          </Confirm>
        </Actions>
      </SidePanel.Section>
    </Panel>
  );
}

/* ── Requests and gaps ───────────────────────────────────────────────── */

export interface Request {
  id: string;
  name: string;
  initials: string;
  photo?: string;
  title: string;
  when: string;
  where: string;
  pay: string;
  about: string;
  needs: string[];
  tag?: string;
}

export const REQUESTS: Record<string, Request> = {
  quick: {
    id: 'quick',
    name: 'Mia T',
    initials: 'MT',
    title: 'Community access with Mia',
    when: 'Thursday 26 Nov, 1:00pm — 3:00pm',
    where: 'Marrickville · 2.1 km away',
    pay: '$102.62',
    tag: 'Quick Job',
    about: 'Mia is 24 and loves art galleries and op shops. She’d like someone to go with her to the Marrickville markets this week.',
    needs: ['Community access', 'Help with public transport', 'Light personal care'],
  },
  lily: {
    id: 'lily',
    name: 'Lily S',
    initials: 'LS',
    photo: `${PEOPLE}lily.png`,
    title: 'Afternoon support with Lily',
    when: 'Friday 27 Nov, 1:00pm — 5:00pm',
    where: 'Newtown · 3.4 km away',
    pay: '$205.24',
    about: 'Lily is looking for a regular Friday afternoon worker to help with shopping, cooking dinner and getting to her pottery class.',
    needs: ['Meal preparation', 'Out in the community', 'Help around the house'],
  },
  noah: {
    id: 'noah',
    name: 'Noah P',
    initials: 'NP',
    title: 'Social support with Noah',
    when: 'Friday 27 Nov, 2:00pm — 4:00pm',
    where: 'Dulwich Hill · 2.8 km away',
    pay: '$102.62',
    about: 'Noah would like company at the cinema and help planning his weekend.',
    needs: ['Out in the community', 'Planning and organising'],
  },
  grace: {
    id: 'grace',
    name: 'Grace W',
    initials: 'GW',
    title: 'Swimming with Grace',
    when: 'Friday 27 Nov, 1:00pm — 3:00pm',
    where: 'Enmore · 1.6 km away',
    pay: '$102.62',
    about: 'Grace swims at the Annette Kellerman centre and needs support getting changed and in the pool.',
    needs: ['Personal care and hygiene', 'Wheelchair support'],
  },
};

function RequestPanel({ id }: { id?: string }) {
  const { open, inMessages } = usePanel();
  const r = REQUESTS[id ?? 'quick'];
  return (
    <Panel label={`Request: ${r.title}`}>
      <SidePanel.Section>
        <ProfileHeader
          photo={r.photo}
          initials={r.initials}
          title={r.title}
          meta={[r.when, r.where]}
          tags={r.tag ? <Tag>{r.tag}</Tag> : undefined}
          actions={
            inMessages ? undefined : (
              <ActionLink arrow={false} onClick={() => open({ type: 'requestMessage', id: r.id })}>
                Message {r.name.split(' ')[0]} <I.chat size={16} />
              </ActionLink>
            )
          }
        >
          <KeyValueList variant="boxed" items={[{ label: 'You’d earn', value: r.pay }]} />
        </ProfileHeader>
      </SidePanel.Section>
      <SidePanel.Section title={`About ${r.name.split(' ')[0]}`}>
        <div className="pg-panel-text">
          <p>{r.about}</p>
        </div>
      </SidePanel.Section>
      <SidePanel.Section title="Support needed">
        <ChipGroup>
          {r.needs.map((n) => (
            <Chip key={n}>{n}</Chip>
          ))}
        </ChipGroup>
      </SidePanel.Section>
      <SidePanel.Section title="Why you’re a good fit">
        <IconList
          items={[
            { icon: <I.tick />, label: 'Fits your free time' },
            { icon: <I.tick />, label: 'You offer all the support they need' },
            {
              icon: <I.tick />,
              label: 'Your checks and First Aid are current',
            },
          ]}
        />
        <Actions>
          <Confirm
            toast={{
              title: 'Request accepted',
              description: `We’ve let ${r.name.split(' ')[0]} know. It’s in your calendar as pending.`,
            }}
          >
            Accept
          </Confirm>
          <Confirm
            variant="secondary"
            toast={{
              title: 'Request declined',
              description: 'We won’t show it to you again.',
            }}
          >
            Not for me
          </Confirm>
        </Actions>
      </SidePanel.Section>
    </Panel>
  );
}

function GapPanel({ id }: { id?: string }) {
  const { open } = usePanel();
  const g = GAPS.find((x) => x.id === id) ?? GAPS[0];
  const people = id === 'wed' ? ['noah'] : id === 'thu' ? ['grace', 'noah'] : ['lily', 'noah', 'grace'];
  return (
    <Panel label="Fill a gap">
      <SidePanel.Section>
        <Title meta="You’re available and these clients nearby need support then.">{g.when}</Title>
        <KeyValueList variant="boxed" items={[{ label: 'Earn up to', value: g.pay }]} />
      </SidePanel.Section>
      <SidePanel.Section title={`${people.length} ${people.length === 1 ? 'client needs' : 'clients need'} support`}>
        <ListGroup className="pg-panel-list">
          {people.map((p) => {
            const r = REQUESTS[p];
            return (
              <ListRow
                key={p}
                leading={<Avatar src={r.photo} fallback={r.initials} alt="" size="lg" shape="arch" />}
                title={r.name}
                description={`${r.when.split(', ')[1]} · ${r.where.split(' · ')[1]}`}
                action={<ActionLink onClick={() => open({ type: 'request', id: p })}>View</ActionLink>}
              />
            );
          })}
        </ListGroup>
      </SidePanel.Section>
      <SidePanel.Section title="Not free after all?">
        <ActionLink onClick={() => open({ type: 'availability' })}>Update availability</ActionLink>
      </SidePanel.Section>
    </Panel>
  );
}

function ShufflePanel() {
  return (
    <Panel label="Move a personal event">
      <SidePanel.Section>
        <Title meta="Luke C has asked for a longer session on Thursday.">Unlock 2 extra hours with Luke</Title>
        <KeyValueList variant="boxed" items={[{ label: 'Extra you could earn', value: 'Up to $156.55' }]} />
      </SidePanel.Section>
      <SidePanel.Section title="Thursday now">
        <KeyValueList
          items={[
            { label: 'Fitness', value: '8:30am – 10:00am' },
            { label: 'Luke C', value: '10:00am – 12:30pm' },
          ]}
        />
      </SidePanel.Section>
      <SidePanel.Section title="If you move Fitness an hour earlier">
        <KeyValueList
          variant="strong"
          items={[
            { label: 'Fitness', value: '7:30am – 9:00am' },
            { label: 'Luke C', value: '9:00am – 1:30pm' },
          ]}
        />
        <IconList
          items={[
            {
              icon: <I.calendar />,
              label: 'We’ll move the event in your Google Calendar for you.',
            },
          ]}
        />
        <Actions>
          <Confirm
            toast={{
              title: 'Calendar updated',
              description: 'Fitness moved to 7:30am. Luke’s booking is now 9am – 1:30pm.',
            }}
          >
            Move event and accept
          </Confirm>
          <Confirm variant="secondary" toast={{ title: 'No changes made' }}>
            Keep my plans
          </Confirm>
        </Actions>
      </SidePanel.Section>
    </Panel>
  );
}

function MeetGreetPanel() {
  return (
    <Panel label="Meet and Greet invitation">
      <SidePanel.Section>
        <ProfileHeader initials="PK" title="Meet & Greet with Priya" meta={['Friday 30 Dec, 1:00pm', '15 minute video call']} tags={<Tag>Meet & Greet</Tag>} />
      </SidePanel.Section>
      <SidePanel.Section title="About Priya">
        <div className="pg-panel-text">
          <p>Priya is looking for a weekly worker for Tuesday mornings: help with shopping, cooking and getting to her physio.</p>
        </div>
      </SidePanel.Section>
      <SidePanel.Section title="Before the call">
        <IconList
          items={[
            {
              icon: <I.chat />,
              label: 'Say a bit about yourself and how you like to work',
            },
            {
              icon: <I.heart />,
              label: 'Ask Priya what a good day of support looks like',
            },
          ]}
        />
        <Actions>
          <Confirm
            toast={{
              title: 'Meet & Greet accepted',
              description: 'We’ve added it to your calendar with the video link.',
            }}
          >
            Accept
          </Confirm>
          <Confirm
            variant="secondary"
            toast={{
              title: 'Asked for another time',
              description: 'Priya will suggest a new time.',
            }}
          >
            Suggest another time
          </Confirm>
        </Actions>
      </SidePanel.Section>
    </Panel>
  );
}

function CancelledPanel() {
  const { open } = usePanel();
  return (
    <Panel label="Cancelled booking">
      <SidePanel.Section>
        <ProfileHeader initials="TW" title="Afternoon with Tom" meta={['Tuesday 24 Nov, 3:00pm — 5:00pm', 'Cancelled by Tom W on 22 Nov']} tags={<Tag tone="danger">Cancelled</Tag>} />
      </SidePanel.Section>
      <SidePanel.Section title="What happens now">
        <IconList
          items={[
            {
              icon: <I.checkCircle />,
              label: 'Cancelled less than 2 days ahead, so you’ll still be paid. It’s on your next invoice.',
            },
            {
              icon: <I.calendar />,
              label: 'Your Tuesday afternoon is free again.',
            },
          ]}
        />
        <ActionLink onClick={() => open({ type: 'gap', id: 'thu' })}>Find work for this time</ActionLink>
      </SidePanel.Section>
    </Panel>
  );
}

function PersonalPanel() {
  return (
    <Panel label="Personal event">
      <SidePanel.Section>
        <Title meta="From your Google Calendar. Only you can see it.">Fitness</Title>
        <KeyValueList variant="boxed" items={[{ label: 'Thursday 26 Nov', value: '8:30am – 10:00am' }]} />
        <IconList
          items={[
            {
              icon: <I.lock />,
              label: 'Clients see this time as unavailable, not what it is.',
            },
          ]}
        />
        <ActionLink>Edit in Google Calendar</ActionLink>
      </SidePanel.Section>
    </Panel>
  );
}

/* ── Availability and profile ────────────────────────────────────────── */

const WEEK: { day: string; on: boolean; from: string; to: string }[] = [
  { day: 'Monday', on: true, from: '9', to: '17' },
  { day: 'Tuesday', on: true, from: '13', to: '17' },
  { day: 'Wednesday', on: true, from: '9', to: '17' },
  { day: 'Thursday', on: true, from: '9', to: '17' },
  { day: 'Friday', on: false, from: '9', to: '17' },
  { day: 'Saturday', on: false, from: '9', to: '17' },
  { day: 'Sunday', on: false, from: '9', to: '17' },
];

function AvailabilityPanel() {
  const [week, setWeek] = useState(WEEK);
  return (
    <Panel label="Update availability">
      <SidePanel.Section>
        <Title meta="Clients search by availability. Your Google Calendar events are taken out automatically.">Your availability</Title>
      </SidePanel.Section>
      <SidePanel.Section title="Each week">
        <ul className="pg-week">
          {week.map((d, i) => {
            const set = (patch: Partial<typeof d>) => setWeek((w) => w.map((x, j) => (j === i ? { ...x, ...patch } : x)));
            return (
              <li key={d.day} className="pg-week-day" data-on={d.on || undefined}>
                <div className="pg-week-head">
                  <div>
                    <p className="pg-week-name">{d.day}</p>
                    {!d.on && <p className="pg-label">Not available</p>}
                  </div>
                  <Switch aria-label={`Available on ${d.day}`} checked={d.on} onCheckedChange={(on) => set({ on })} />
                </div>
                {d.on && (
                  <div className="pg-week-times">
                    <Field.Root>
                      <Field.Label className="ds-visually-hidden">{d.day} from</Field.Label>
                      <Select value={d.from} onValueChange={(v) => set({ from: String(v) })} items={TIMES} />
                    </Field.Root>
                    <span className="pg-label" aria-hidden>
                      –
                    </span>
                    <Field.Root>
                      <Field.Label className="ds-visually-hidden">{d.day} to</Field.Label>
                      <Select value={d.to} onValueChange={(v) => set({ to: String(v) })} items={TIMES} />
                    </Field.Root>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        <Actions>
          <Confirm
            toast={{
              title: 'Availability updated',
              description: 'Clients will see your new times straight away.',
            }}
          >
            Save availability
          </Confirm>
        </Actions>
      </SidePanel.Section>
    </Panel>
  );
}

const INTERESTS = ['Gardening', 'Cats', 'Cooking', 'Music', 'Footy', 'Art and craft', 'Movies', 'Reading', 'Travel', 'Gaming', 'Fitness', 'Dogs'];

const SUPPORT_GENERAL = [
  'Wheelchair support',
  'Personal care and hygiene',
  'Help around the house',
  'Out in the community',
  'Diabetes management',
  'Mental health support',
  'Transport',
  'Shopping and errands',
];
const SUPPORT_SPECIAL = ['Allergies', 'Bowel care', 'Epilepsy or seizures', 'Behaviour management', 'Mealtime management', 'Manual handling', 'Catheter care', 'Medication support'];
const GOALS = ['Study and work', 'Health and wellbeing', 'Building independence', 'Social life and friendships', 'Getting out and about', 'Home and daily living'];
const VALUES = ['Patient', 'Empathetic', 'Easy-going', 'Organised', 'Reliable', 'Fun', 'Calm', 'Honest', 'Respectful', 'Creative'];
const ABOUT = [
  'Hi, I’m Jessica! I’ve been a support worker for 4 years, mostly with adults with cerebral palsy and other physical disabilities. I have a Bachelor of Social Science (Ageing and Disability) and a Cert IV in Disability Support, and I speak English and Auslan. I’m experienced with personal care, mealtime management and epilepsy support.',
  'I’m big on letting people do things their way. I’m there to help, not take over. I love supporting people with their goals, whether that’s starting a course, getting stronger or simply getting out into the community more. I’m calm, patient and organised, and I’m always up for a laugh.',
  'Outside of work, you’ll find me in the garden, hanging out with my cat Pickles, or belting out “Don’t Stop Me Now” at karaoke. I live in the Inner West and I’m happy to get out and about, whether that’s a trip to the shops, a coffee or a movie.',
].join('\n\n');
const DOCUMENTS: { name: string; meta: string; panel?: PanelSpec }[] = [
  {
    name: 'NDIS Worker Screening Check',
    meta: 'Verified · expires March 2029',
  },
  { name: 'National police check', meta: 'Verified · renew by August 2027' },
  {
    name: 'First Aid and CPR',
    meta: 'CPR expires 16 December 2026',
    panel: { type: 'renewal' },
  },
  { name: 'Working with Children Check', meta: 'Verified · expires May 2030' },
  {
    name: 'Driver’s licence',
    meta: 'Not added yet',
    panel: { type: 'licence' },
  },
];

/** A grid of checkboxes for picking several options. */
function CheckGroup({ label, options, initial }: { label: string; options: string[]; initial: string[] }) {
  return (
    <Field.Group legend={label}>
      <div className="pg-checks">
        {options.map((o) => (
          <Checkbox key={o} defaultChecked={initial.includes(o)}>
            {o}
          </Checkbox>
        ))}
      </div>
    </Field.Group>
  );
}

/** A list you can add to and remove from, such as qualifications or artists. */
function EditableList({ label, initial, placeholder }: { label: string; initial: string[]; placeholder: string }) {
  const [items, setItems] = useState(initial);
  const [draft, setDraft] = useState('');
  const add = () => {
    if (!draft.trim()) return;
    setItems((x) => [...x, draft.trim()]);
    setDraft('');
  };
  return (
    <Field.Group>
      <ul className="pg-rows">
        {items.map((it, i) => (
          <li key={it} className="pg-row">
            <Textarea autoGrow aria-label={`${label} ${i + 1}`} defaultValue={it} />
            <Button variant="ghost" size="sm" aria-label={`Remove ${it}`} className="pg-remove" onClick={() => setItems((x) => x.filter((y) => y !== it))}>
              Remove
            </Button>
          </li>
        ))}
      </ul>
      <div className="pg-add-row">
        <Field.Root>
          <Field.Label className="ds-visually-hidden">Add to {label.toLowerCase()}</Field.Label>
          <Input
            placeholder={placeholder}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                add();
              }
            }}
          />
        </Field.Root>
        <Button variant="secondary" size="sm" onClick={add} disabled={!draft.trim()}>
          Add
        </Button>
      </div>
    </Field.Group>
  );
}

function EditProfilePanel() {
  const { open } = usePanel();
  const [hasVideo, setHasVideo] = useState(true);
  return (
    <Panel label="Edit profile">
      <SidePanel.Section>
        <Title meta="Clients read this before they book you. Changes show on your profile straight away.">Edit profile</Title>
      </SidePanel.Section>

      <SidePanel.Section title="Photo and name">
        <div className="pg-photo-edit">
          <Avatar src={`${PEOPLE}jessica.png`} fallback="JH" alt="Your profile photo" size="xl" shape="arch" />
          <Field.Root>
            <Field.Label>Profile photo</Field.Label>
            <Input type="file" accept="image/*" />
            <Field.Description>A clear, smiling photo of your face.</Field.Description>
          </Field.Root>
        </div>
        <Field.Root>
          <Field.Label>Name shown to clients</Field.Label>
          <Input defaultValue="Jessica H" />
          <Field.Description>Your first name and the first letter of your last name.</Field.Description>
        </Field.Root>
        <Field.Root>
          <Field.Label>Headline</Field.Label>
          <Input defaultValue="Disability Support Worker" />
        </Field.Root>
        <Switch defaultChecked>Show me as open to work</Switch>
      </SidePanel.Section>

      <SidePanel.Section title="Personal details">
        <Select
          label="Gender"
          defaultValue="female"
          items={[
            { label: 'Female', value: 'female' },
            { label: 'Male', value: 'male' },
            { label: 'Non-binary', value: 'nonbinary' },
            { label: 'Prefer not to say', value: 'none' },
          ]}
        />
        <Field.Root>
          <Field.Label>Date of birth</Field.Label>
          <Input type="date" defaultValue="1991-03-08" />
          <Field.Description>Clients see your age, not your birthday.</Field.Description>
        </Field.Root>
        <Field.Root>
          <Field.Label>Languages</Field.Label>
          <Input defaultValue="English, Auslan" />
        </Field.Root>
        <Field.Root>
          <Field.Label>Area you live in</Field.Label>
          <Input defaultValue="Inner West" />
        </Field.Root>
        <Select
          label="How far you’ll travel"
          defaultValue="10"
          items={[
            { label: 'Within 5km', value: '5' },
            { label: 'Within 10km', value: '10' },
            { label: 'Within 20km', value: '20' },
            { label: 'Within 30km', value: '30' },
          ]}
        />
        <Select
          label="Years of experience"
          defaultValue="4"
          items={['Less than 1', '1', '2', '3', '4', '5', '6 to 10', 'More than 10'].map((v) => ({
            label: v === '1' ? '1 year' : `${v} years`,
            value: v,
          }))}
        />
      </SidePanel.Section>

      <SidePanel.Section title="About">
        <Field.Root>
          <Field.Label>About you</Field.Label>
          <Textarea rows={14} defaultValue={ABOUT} />
          <Field.Description>Write in your own words. 3 short paragraphs is plenty.</Field.Description>
        </Field.Root>
        <Field.Root>
          <Field.Label>A fun fact about you</Field.Label>
          <Textarea rows={3} defaultValue="Jessica loves gardening and her cat, Pickles. Her go-to karaoke song is Don’t Stop Me Now." />
          <Field.Description>Shown in a quote at the bottom of your profile.</Field.Description>
        </Field.Root>
      </SidePanel.Section>

      <SidePanel.Section title="Video intro" meta="Optional. Clients who watch a video are more likely to book.">
        {hasVideo ? (
          <div className="pg-video-row">
            <img src={`${PEOPLE}jessica-video.png`} alt="" />
            <div>
              <p className="pg-row-title">jessica-intro.mp4</p>
              <p className="pg-label">0:48 · added 2 November</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setHasVideo(false)}>
              Remove
            </Button>
          </div>
        ) : null}
        <Field.Root>
          <Field.Label>{hasVideo ? 'Replace video' : 'Upload a video'}</Field.Label>
          <Input type="file" accept="video/*" onChange={() => setHasVideo(true)} />
          <Field.Description>Up to 2 minutes. Say hello and what you enjoy about support work.</Field.Description>
        </Field.Root>
      </SidePanel.Section>

      <SidePanel.Section title="Support offered">
        <CheckGroup label="General support" options={SUPPORT_GENERAL} initial={SUPPORT_GENERAL.slice(0, 6)} />
        <CheckGroup label="Specialised support" options={SUPPORT_SPECIAL} initial={SUPPORT_SPECIAL.slice(0, 5)} />
      </SidePanel.Section>

      <SidePanel.Section title="Goals I can support">
        <CheckGroup label="Pick up to 3" options={GOALS} initial={GOALS.slice(0, 3)} />
      </SidePanel.Section>

      <SidePanel.Section title="Personal values">
        <CheckGroup label="Words that describe you" options={VALUES} initial={VALUES.slice(0, 5)} />
      </SidePanel.Section>

      <SidePanel.Section title="Interests">
        <CheckGroup label="What you enjoy" options={INTERESTS} initial={['Gardening', 'Cats']} />
        <Field.Root>
          <Field.Label>Something else?</Field.Label>
          <Input placeholder="Bird watching" />
        </Field.Root>
      </SidePanel.Section>

      <SidePanel.Section title="Availability">
        <p className="pg-label">Monday, Wednesday and Thursday 9am – 5pm. Tuesday 1pm – 5pm.</p>
        <ActionLink onClick={() => open({ type: 'availability' })}>Update availability</ActionLink>
      </SidePanel.Section>

      <SidePanel.Section title="Verified documents" meta="Hireup checks these, so you can renew or add them but not edit the details.">
        <ul className="pg-rows">
          {DOCUMENTS.map((d) => (
            <li key={d.name} className="pg-row">
              <div>
                <p className="pg-row-title">{d.name}</p>
                <p className="pg-label">{d.meta}</p>
              </div>
              {d.panel ? (
                <ActionLink arrow={false} onClick={() => open(d.panel!)}>
                  {d.meta === 'Not added yet' ? 'Add' : 'Renew'}
                </ActionLink>
              ) : (
                <Tag tone="success">Verified</Tag>
              )}
            </li>
          ))}
        </ul>
      </SidePanel.Section>

      <SidePanel.Section title="Qualifications">
        <EditableList
          label="Qualification"
          placeholder="Add a qualification"
          initial={['Bachelor of Social Science (Ageing and Disability)', 'Certificate IV in Mental Health', 'Certificate IV in Disability Support', 'Diploma of Allied Health Assistance']}
        />
      </SidePanel.Section>

      <SidePanel.Section title="Other preferences">
        <Switch>I’m ok with smoking</Switch>
        <Switch defaultChecked>I’m ok with pets</Switch>
      </SidePanel.Section>

      <SidePanel.Section title="Spotify" meta="Connected as jess.h. Pick the artists to show on your profile.">
        <EditableList label="Artist" placeholder="Add an artist" initial={['Michael Jackson', 'Harry Styles', 'Queen', 'Ariana Grande', 'ABBA', 'Fleetwood Mac']} />
        <Switch defaultChecked>Show Spotify on my profile</Switch>
      </SidePanel.Section>

      <SidePanel.Section title="Community feedback" meta="Feedback is written by clients, so you can’t edit it, but you can choose whether to show it.">
        <Switch defaultChecked>Show feedback on my profile</Switch>
        <Switch defaultChecked>Show top compliments</Switch>
      </SidePanel.Section>

      <Actions>
        <Confirm
          toast={{
            title: 'Profile saved',
            description: 'Clients will see your changes straight away.',
          }}
        >
          Save changes
        </Confirm>
      </Actions>
    </Panel>
  );
}

function InterestsPanel() {
  const [picked, setPicked] = useState(['Gardening', 'Cats']);
  return (
    <Panel label="Add interests">
      <SidePanel.Section>
        <Title meta="Shared interests help clients feel at ease. Add 5 or more.">Add interests</Title>
        <ProgressBar value={Math.min(100, (picked.length / 5) * 100)} label="Interests added" showValue={false} />
        <p className="pg-label">{picked.length} of 5 added</p>
      </SidePanel.Section>
      <SidePanel.Section title="Pick what you enjoy">
        <div className="pg-checks">
          {INTERESTS.map((n) => (
            <Checkbox key={n} checked={picked.includes(n)} onCheckedChange={(on) => setPicked((p) => (on ? [...p, n] : p.filter((x) => x !== n)))}>
              {n}
            </Checkbox>
          ))}
        </div>
        <Field.Root>
          <Field.Label>Something else?</Field.Label>
          <Input placeholder="Bird watching" />
        </Field.Root>
        <Actions>
          <Confirm
            toast={{
              title: 'Interests saved',
              description: `${picked.length} interests on your profile.`,
            }}
          >
            Save interests
          </Confirm>
        </Actions>
      </SidePanel.Section>
    </Panel>
  );
}

function HelpPanel() {
  const toasts = useToast();
  return (
    <Panel label="Help">
      <SidePanel.Section>
        <Title meta="Find an answer or talk to the Hireup team.">How can we help?</Title>
        <Field.Root>
          <Field.Label>Search help</Field.Label>
          <Input type="search" placeholder="Getting paid" />
        </Field.Root>
      </SidePanel.Section>
      <SidePanel.Section title="Popular topics">
        <ul className="pg-links">
          {['Getting paid and invoices', 'When a client cancels', 'Updating your availability', 'Safety and incidents', 'Levels and your rate'].map((t) => (
            <li key={t}>
              <ActionLink>{t}</ActionLink>
            </li>
          ))}
        </ul>
      </SidePanel.Section>
      <SidePanel.Section title="Talk to us">
        <IconList
          items={[
            { icon: <I.chat />, label: 'Chat with us, 7am – 10pm every day' },
            {
              icon: <I.warning />,
              label: 'If someone is in danger, call 000 first',
            },
          ]}
        />
        <Actions>
          <Button
            variant="primary"
            onClick={() =>
              toasts.add({
                title: 'Chat started',
                description: 'Someone from Hireup will reply in a few minutes.',
                type: 'info',
              } as never)
            }
          >
            Start a chat
          </Button>
        </Actions>
      </SidePanel.Section>
    </Panel>
  );
}

function RequestMessagePanel({ id }: { id?: string }) {
  const r = REQUESTS[id ?? 'quick'];
  return (
    <Panel label={`Message ${r.name}`}>
      <SidePanel.Section>
        <div className="pg-panel-person">
          <Avatar src={r.photo} fallback={r.initials} alt="" size="lg" shape="arch" />
          <Title meta={r.title}>{r.name}</Title>
        </div>
      </SidePanel.Section>
      <SidePanel.Section title="Introduce yourself">
        <Textarea
          rows={5}
          aria-label={`Message ${r.name}`}
          defaultValue={`Hi ${r.name.split(' ')[0]}, I’m Jessica. I saw your request and I’d love to help. Happy to have a quick call first if that suits you.`}
        />
        <Actions>
          <Confirm
            toast={{
              title: 'Message sent',
              description: `${r.name.split(' ')[0]} will see it in the Hireup app.`,
            }}
          >
            Send
          </Confirm>
        </Actions>
      </SidePanel.Section>
    </Panel>
  );
}

const PANELS: Record<string, (p: { id?: string }) => ReactNode> = {
  booking: BookingPanel,
  message: MessagePanel,
  client: ClientPanel,
  invoices: InvoicesPanel,
  gaps: GapsPanel,
  gap: GapPanel,
  level: LevelPanel,
  renewal: RenewalPanel,
  licence: LicencePanel,
  request: RequestPanel,
  requestMessage: RequestMessagePanel,
  shuffle: ShufflePanel,
  meetGreet: MeetGreetPanel,
  cancelled: CancelledPanel,
  personal: PersonalPanel,
  availability: AvailabilityPanel,
  editProfile: EditProfilePanel,
  interests: InterestsPanel,
  help: HelpPanel,
};

/** The round help button, bottom right. Opens the help panel. */
export function HelpButton() {
  const { open } = usePanel();
  return (
    <button type="button" className="pg-help ds-focus-ring" aria-label="Help" onClick={() => open({ type: 'help' })}>
      <BrandMark size={28} />
    </button>
  );
}
