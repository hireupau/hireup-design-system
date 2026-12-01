/*
 * Client side panels: the client's view of a booking, the same side panel the
 * worker sees, written from the client's side (their support worker, their
 * cost, their team). Opened from links on the client dashboard.
 */
import { createContext, useContext, useRef, useState, type ReactNode } from 'react';
import { ActionLink, Avatar, Button, IconList, KeyValueList, ListGroup, ListRow, ProfileHeader, SidePanel, Tag, useToast } from '../index';
import { CIMG, WORKERS } from './client-workers';
import { I, PEOPLE, clientHref, setParams } from './shared';

/* ── Panel state ─────────────────────────────────────────────────────── */

export type ClientPanelSpec = { type: 'booking' | 'notes' | 'replacement'; id?: string };
type ClientPanelApi = { panel: ClientPanelSpec | null; open: (p: ClientPanelSpec) => void; close: () => void; inMessages?: boolean };
const ClientPanelContext = createContext<ClientPanelApi>({ panel: null, open: () => {}, close: () => {} });
export const useClientPanel = () => useContext(ClientPanelContext);

/** The open panel lives in the URL (?cpanel=booking&cid=…), so every panel has its own link. */
export function ClientPanelProvider({ children, initial = null, inMessages = false }: { children: ReactNode; initial?: ClientPanelSpec | null; inMessages?: boolean }) {
  const [panel, setPanel] = useState<ClientPanelSpec | null>(() => {
    const q = new URLSearchParams(location.search);
    const type = q.get('cpanel') as ClientPanelSpec['type'] | null;
    return type ? { type, id: q.get('cid') ?? undefined } : initial;
  });
  const open = (p: ClientPanelSpec | null) => {
    setPanel(p);
    setParams({ cpanel: p?.type ?? null, cid: p?.id ?? null });
  };
  return <ClientPanelContext.Provider value={{ panel, open, close: () => open(null), inMessages }}>{children}</ClientPanelContext.Provider>;
}

/* ── Bookings, from the client's side ────────────────────────────────── */

export interface ClientBooking {
  worker: string;
  photo: string;
  initials: string;
  title: string;
  when: string;
  where: string;
  cost: string;
  confirmed: boolean;
  about: string;
  checklist: string[];
}

export const CBOOKINGS: Record<string, ClientBooking> = {
  'jessica-tue': {
    worker: 'Jessica M.',
    photo: `${CIMG}jessica.png`,
    initials: 'JM',
    title: 'Weekly outing with Jessica',
    when: 'Every Tuesday, 10:00am – 12:00pm',
    where: '123 Some St, Redfern',
    cost: '$95.76',
    confirmed: true,
    about: 'Jessica takes you out every Tuesday. She’ll check how you’re going before each session, and she has the notes from your last outing.',
    checklist: ['Jessica has confirmed today’s session', 'Send a check-in before 9am so Jessica knows how you’re going'],
  },
  'jessica-thu': {
    worker: 'Jessica M.',
    photo: `${CIMG}jessica.png`,
    initials: 'JM',
    title: 'Weekly hangout with Jessica',
    when: 'Every Thursday, 9:00 – 11:00am',
    where: 'Marrickville',
    cost: '$76.97',
    confirmed: true,
    about: 'A regular Thursday catch-up. Let Jessica know in advance if you’d like to change the plan.',
    checklist: ['Jessica has confirmed this session'],
  },
  'tom-wed': {
    worker: 'Tom G.',
    photo: `${CIMG}tom.png`,
    initials: 'TG',
    title: 'Weekly doctor’s appointment transport with Tom',
    when: 'Every Wednesday, 9:00 – 11:30am',
    where: 'Marrickville',
    cost: '$128.40',
    confirmed: true,
    about: 'Tom drives you to your regular appointment and waits with you. Add any changes to your appointment time to your team notes.',
    checklist: ['Tom has confirmed this booking', 'Have your appointment letter ready'],
  },
  'liam-lunch': {
    worker: 'Liam W.',
    photo: `${CIMG}liam.png`,
    initials: 'LW',
    title: 'Lunch at home with Liam',
    when: 'Wednesday, 12:00 – 3:00pm',
    where: 'Marrickville',
    cost: '$0 until confirmed',
    confirmed: false,
    about: 'Liam hasn’t accepted this booking yet. You’ll hear back soon, or you can message him to talk through the plan.',
    checklist: ['Waiting for Liam to accept', 'You can message Liam to talk through the plan'],
  },
  'liam-mg': {
    worker: 'Liam O.',
    photo: `${CIMG}liam.png`,
    initials: 'LO',
    title: 'Meet & Greet (15min video call) with Liam',
    when: 'Thursday, 2:00 – 2:15pm',
    where: 'Online',
    cost: 'Free',
    confirmed: true,
    about: 'A free 15 minute video call to check you’re a good fit before you book your first session.',
    checklist: ['Liam has confirmed the call', 'Find a quiet space with a working camera and microphone'],
  },
  'john-mg': {
    worker: 'John B.',
    photo: `${PEOPLE}john.png`,
    initials: 'JB',
    title: 'Meet & Greet (15min online call) with John',
    when: 'Thursday, 2:00 – 2:15pm',
    where: 'Online',
    cost: 'Free',
    confirmed: true,
    about: 'A free 15 minute video call to check you’re a good fit before you book your first session.',
    checklist: ['John has confirmed the call'],
  },
};

function ClientBookingPanel({ id }: { id?: string }) {
  const { close, inMessages } = useClientPanel();
  const toast = useToast();
  const b = CBOOKINGS[id ?? 'jessica-tue'];
  const first = b.worker.split(' ')[0];
  return (
    <SidePanel.Root label={`Booking: ${b.title}`} onClose={close}>
      <SidePanel.Section>
        <ProfileHeader
          photo={b.photo}
          initials={b.initials}
          title={b.title}
          meta={[b.when, b.where]}
          actions={
            <>
              {!inMessages && (
                <ActionLink arrow={false} render={<a href={clientHref('messages')} />} nativeButton={false}>
                  Message {first} <I.chat size={16} />
                </ActionLink>
              )}
              <ActionLink arrow={false} onClick={() => toast.add({ title: 'Reschedule request sent', description: `${first} will confirm the new time.`, type: 'success' })}>
                Request a change <I.calendar size={16} />
              </ActionLink>
            </>
          }
        >
          <KeyValueList variant="boxed" items={[{ label: 'Estimated cost', value: b.cost }]} />
        </ProfileHeader>
      </SidePanel.Section>
      <SidePanel.Section tag={b.confirmed ? <Tag tone="success">Confirmed</Tag> : <Tag>Waiting for {first}</Tag>} title={b.confirmed ? `${first} has confirmed` : `${first} hasn’t accepted yet`}>
        <IconList items={b.checklist.map((label) => ({ icon: <I.tick />, label }))} />
      </SidePanel.Section>
      <SidePanel.Section tag={<Tag tone="muted">Shared with team</Tag>} title="About this session" meta="Your support team can see this">
        <div className="pg-panel-text">
          <p>{b.about}</p>
        </div>
      </SidePanel.Section>
      <SidePanel.Section title="Need to cancel?">
        <div className="pg-panel-text">
          <p>Let us know at least 48 hours before, so {first} can plan their week.</p>
        </div>
        <Button variant="danger" onClick={() => toast.add({ title: 'Cancellation request sent', description: `${first} and Hireup will be told.`, type: 'success' })}>
          Cancel booking
        </Button>
      </SidePanel.Section>
    </SidePanel.Root>
  );
}

/* ── Case notes shared by a worker ───────────────────────────────────── */

function NotesPanel() {
  const { close } = useClientPanel();
  return (
    <SidePanel.Root label="Jessica’s notes from your last session" onClose={close}>
      <SidePanel.Section tag={<Tag tone="muted">Shared with team</Tag>} title="Notes from your last session" meta="Written by Jessica M.">
        <div className="pg-panel-text">
          <p>You were relaxed and keen to get outside. You stopped for a short break after about an hour and enjoyed a snack on the way back.</p>
          <p>Plan a shorter outing next time, somewhere calm, with a seat nearby.</p>
        </div>
      </SidePanel.Section>
    </SidePanel.Root>
  );
}

/* ── Finding a replacement for a cancelled session ───────────────────── */

function ReplacementPanel() {
  const { close } = useClientPanel();
  const toast = useToast();
  const options = ['jessica', 'miriam', 'sasha'].map((id) => WORKERS.find((w) => w.id === id)!);
  return (
    <SidePanel.Root label="Find a replacement" onClose={close}>
      <SidePanel.Section title="Tuesday, 2 – 4pm needs cover" meta="Tess B. can’t make next week’s session">
        <div className="pg-panel-text">
          <p>Ask a support worker to take this session. They’ll confirm if they can make it, and you’ll get a notification.</p>
        </div>
      </SidePanel.Section>
      <SidePanel.Section title="Workers who could cover">
        <ListGroup>
          {options.map((w) => (
            <ListRow
              key={w.id}
              leading={<Avatar src={w.photo} fallback={w.first.slice(0, 2)} alt="" size="lg" shape="arch" />}
              title={w.name}
              description={w.available.slice(0, 2).join(' • ')}
              action={
                <ActionLink
                  arrow={false}
                  onClick={() => toast.add({ title: `Request sent to ${w.first}`, description: 'You’ll hear back within 48 hours.', type: 'success' })}
                >
                  Ask to cover
                </ActionLink>
              }
            />
          ))}
        </ListGroup>
      </SidePanel.Section>
    </SidePanel.Root>
  );
}

/** Renders the open client panel. Keeps the last one for the slide-out. */
export function ClientPanelHost() {
  const { panel } = useClientPanel();
  const last = useRef(panel);
  if (panel) last.current = panel;
  const spec = panel ?? last.current;
  if (!spec) return null;
  if (spec.type === 'notes') return <NotesPanel />;
  if (spec.type === 'replacement') return <ReplacementPanel />;
  return <ClientBookingPanel key={spec.id} id={spec.id} />;
}
