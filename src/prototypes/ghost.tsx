/*
 * Prototype: Day 0 empty ("ghost") states for Bookings, Explore, Clients and
 * Messages. One module serves all four pages; the HTML entry names which one
 * with <body data-page="…">. Bookings follows Figma: Worker Flow → Day 0 - bookings.
 */
import { StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ActionLink,
  AppShell,
  Button,
  CalendarLegend,
  DateRangeSwitcher,
  IconBadge,
  ListGroup,
  ListRow,
  SegmentedControl,
  ToastProvider,
  WeekCalendar,
  useToast,
  type CalendarDay,
} from '../index';
import { HelpButton, PanelHost, PanelProvider, usePanel } from './panels';
import { clientHref, ClientNav, Day0Nav, I } from './shared';
import './pages.css';

type Page = 'bookings' | 'explore' | 'clients' | 'messages';
const PAGE = (document.body.dataset.page ?? 'bookings') as Page;
/** `client` (body data-side): the client's Day 0 versions of the same pages. */
const CLIENT = document.body.dataset.side === 'client';

const link = (href: string) => ({ render: <a href={href} />, nativeButton: false }) as const;

/* ── Bookings ────────────────────────────────────────────────────────── */

function Bookings() {
  const { open } = usePanel();
  const toast = useToast();
  const days: CalendarDay[] = [
    { weekday: 'Mon', day: 23, available: [9, 17] },
    { weekday: 'Tue', day: 24, available: [9, 17], today: true },
    { weekday: 'Wed', day: 25, available: [9, 17] },
    { weekday: 'Thu', day: 26, available: [9, 17] },
    { weekday: 'Fri', day: 27, available: null },
    { weekday: 'Sat', day: 28, available: null },
    { weekday: 'Sun', day: 29, available: null },
  ];
  return (
    <>
      <h1 className="pg-display">Bookings</h1>
      <ListGroup className="gh-prompts">
        <ListRow
          leading={<IconBadge><I.calendar /></IconBadge>}
          title="Is your availability up to date?"
          description="Clients search by availability, so keeping it current means you won’t miss out on jobs."
          action={
            <Button variant="primary" size="sm" onClick={() => open({ type: 'availability' })}>
              Update availability
            </Button>
          }
        />
        <ListRow
          leading={<IconBadge><I.search /></IconBadge>}
          title="Let us find available booking slots"
          description="We’ll use your free times, the support you offer and your shortlisted clients. You check every connection before anything is set."
          action={<ActionLink {...link('/day0.html')}>Find work</ActionLink>}
        />
        <ListRow
          leading={<IconBadge><I.sync /></IconBadge>}
          title="Connect your existing calendar"
          description="Never miss or double-book a shift. Bring your existing calendar in, so you can see everything at a glance."
          action={<ActionLink onClick={() => toast.add({ title: 'Calendar connections open once you’re approved', type: 'info' })}>Add calendar</ActionLink>}
        />
      </ListGroup>
      <section className="pg-section" aria-labelledby="calendar-title">
        <h2 id="calendar-title" className="pg-section-title">
          Calendar
        </h2>
        <div className="pg-calendar-card">
          <div className="pg-calendar-toolbar">
            <DateRangeSwitcher label="23 Nov – 29 Nov" onPrevious={() => undefined} onNext={() => undefined} />
            <div className="pg-calendar-controls">
              <SegmentedControl
                aria-label="Calendar view"
                defaultValue="week"
                items={[
                  { value: 'week', label: 'Weekly' },
                  { value: 'month', label: 'Monthly' },
                ]}
              />
              <CalendarLegend />
            </div>
          </div>
          <WeekCalendar days={days} events={[]} now={12.5} />
        </div>
      </section>
    </>
  );
}

/* ── Ghost layouts: faint placeholders with a message on top ─────────── */

function EmptyMessage({ icon, title, children, actions }: { icon: ReactNode; title: string; children: ReactNode; actions: ReactNode }) {
  return (
    <div className="gh-message">
      <span className="gh-icon" aria-hidden>
        {icon}
      </span>
      <h2 className="gh-title">{title}</h2>
      <p className="gh-text">{children}</p>
      <div className="gh-actions">{actions}</div>
    </div>
  );
}

const GhostCards = ({ n }: { n: number }) => (
  <ul className="gh-cards" aria-hidden>
    {Array.from({ length: n }, (_, i) => (
      <li key={i} className="gh-card">
        <span className="gh-block gh-thumb" />
        <span className="gh-lines">
          <span className="gh-block" style={{ width: '40%' }} />
          <span className="gh-block" style={{ width: '85%' }} />
          <span className="gh-block" style={{ width: '60%' }} />
        </span>
      </li>
    ))}
  </ul>
);

function Explore() {
  return (
    <>
      <h1 className="pg-display">Explore</h1>
      <div className="gh-stage">
        <div className="gh-ghost" aria-hidden>
          <div className="gh-filters">
            <span className="gh-block" style={{ width: 120 }} />
            <span className="gh-block" style={{ width: 180 }} />
            <span className="gh-block" style={{ width: 240 }} />
          </div>
          <span className="gh-block gh-map" />
          <GhostCards n={6} />
        </div>
        <EmptyMessage
          icon={<I.compass size={28} />}
          title="Find clients near you"
          actions={
            <>
              <Button variant="primary" {...link('/day0.html')}>
                See clients near you
              </Button>
              <ActionLink {...link('/profile-new.html')}>Complete your profile</ActionLink>
            </>
          }
        >
          Once your checks are approved, you can search every client looking for support, filter by the support you offer and send them a message.
        </EmptyMessage>
      </div>
    </>
  );
}

function Clients() {
  return (
    <>
      <h1 className="pg-display">Clients</h1>
      <div className="gh-stage">
        <div className="gh-ghost" aria-hidden>
          <ul className="gh-rows">
            {Array.from({ length: 5 }, (_, i) => (
              <li key={i} className="gh-row">
                <span className="gh-block gh-avatar" />
                <span className="gh-lines">
                  <span className="gh-block" style={{ width: '30%' }} />
                  <span className="gh-block" style={{ width: '70%' }} />
                </span>
                <span className="gh-block" style={{ width: 90 }} />
              </li>
            ))}
          </ul>
        </div>
        <EmptyMessage
          icon={<I.clients size={28} />}
          title="Your clients will live here"
          actions={
            <>
              <Button variant="primary" {...link('/day0.html')}>
                Explore clients near you
              </Button>
              <ActionLink>Invite your existing clients</ActionLink>
            </>
          }
        >
          When you start supporting someone through Hireup, you’ll find their details, goals, notes and bookings here.
        </EmptyMessage>
      </div>
    </>
  );
}

/** Same three-part layout as the in-life Messages page, with nothing in it yet. */
function Messages() {
  return (
    <div className="pg-msg">
      <section className="pg-msg-list" aria-label="Conversations">
        <header className="pg-msg-list-head">
          <h1 className="pg-msg-heading">Messages</h1>
          <Button variant="ghost" iconOnly aria-label="Search messages" disabled>
            <I.search size={18} />
          </Button>
        </header>
        <div className="gh-inbox">
          <span className="gh-bubbles" aria-hidden>
            <span />
            <span />
          </span>
          <h2 className="gh-title">Your messages will live here</h2>
          <p className="gh-text">When you connect with a client, your conversations with them and their family will show up here.</p>
        </div>
      </section>
      <section className="pg-msg-thread gh-thread" aria-label="No conversation selected">
        <div className="gh-thread-empty">
          <p className="gh-text">Finish your Get started checklist to start connecting with clients.</p>
          <ActionLink {...link('/day0.html')}>Go to your checklist</ActionLink>
        </div>
      </section>
    </div>
  );
}

/* ── Client Day 0 versions ───────────────────────────────────────────── */

function ClientBookings() {
  const days: CalendarDay[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((weekday, i) => ({ weekday, day: 23 + i, available: i >= 1 && i <= 3 ? ([9, 17] as [number, number]) : null, today: i === 1 }));
  const toast = useToast();
  return (
    <>
      <h1 className="pg-display">Bookings</h1>
      <ListGroup className="gh-prompts">
        <ListRow
          leading={<IconBadge><I.search /></IconBadge>}
          title="Find a support worker for Tuesday to Thursday"
          description="We’ve matched workers to the days and times you told us. Connect with one to book your first session."
          action={
            <Button variant="primary" size="sm" {...link(clientHref('explore'))}>
              Find support
            </Button>
          }
        />
        <ListRow
          leading={<IconBadge><I.send /></IconBadge>}
          title="Post a request"
          description="Tell us what you need help with and suitable workers who are free will get in touch."
          action={<ActionLink {...link(clientHref('explore', 'post=1'))}>Post a request</ActionLink>}
        />
        <ListRow
          leading={<IconBadge><I.sync /></IconBadge>}
          title="Connect your existing calendar"
          description="See your support sessions next to your appointments, so nothing clashes."
          action={<ActionLink onClick={() => toast.add({ title: 'Calendar connections open after your first booking', type: 'info' })}>Add calendar</ActionLink>}
        />
      </ListGroup>
      <section className="pg-section" aria-labelledby="calendar-title">
        <h2 id="calendar-title" className="pg-section-title">
          Calendar
        </h2>
        <div className="pg-calendar-card">
          <div className="pg-calendar-toolbar">
            <DateRangeSwitcher label="23 Nov – 29 Nov" onPrevious={() => undefined} onNext={() => undefined} />
            <div className="pg-calendar-controls">
              <SegmentedControl
                aria-label="Calendar view"
                defaultValue="week"
                items={[
                  { value: 'week', label: 'Weekly' },
                  { value: 'month', label: 'Monthly' },
                ]}
              />
              <CalendarLegend />
            </div>
          </div>
          <WeekCalendar days={days} events={[]} now={12.5} />
        </div>
      </section>
    </>
  );
}

function ClientTeam() {
  return (
    <>
      <h1 className="pg-display">My Team</h1>
      <div className="gh-stage">
        <div className="gh-ghost" aria-hidden>
          <GhostCards n={4} />
        </div>
        <EmptyMessage
          icon={<I.team size={28} />}
          title="Your support team will live here"
          actions={
            <>
              <Button variant="primary" {...link(clientHref('explore'))}>
                Find support workers
              </Button>
              <ActionLink>Invite a worker you know</ActionLink>
            </>
          }
        >
          Once you book a support worker, you’ll find their details, your bookings together and the notes you share with them here.
        </EmptyMessage>
      </div>
    </>
  );
}

function ClientMessages() {
  return (
    <div className="pg-msg">
      <section className="pg-msg-list" aria-label="Conversations">
        <header className="pg-msg-list-head">
          <h1 className="pg-msg-heading">Messages</h1>
          <Button variant="ghost" iconOnly aria-label="Search messages" disabled>
            <I.search size={18} />
          </Button>
        </header>
        <div className="gh-inbox">
          <span className="gh-bubbles" aria-hidden>
            <span />
            <span />
          </span>
          <h2 className="gh-title">Your messages will live here</h2>
          <p className="gh-text">When you connect with a support worker, your conversations with them will show up here.</p>
        </div>
      </section>
      <section className="pg-msg-thread gh-thread" aria-label="No conversation selected">
        <div className="gh-thread-empty">
          <p className="gh-text">Workers can only message you once you reach out or post a request.</p>
          <ActionLink {...link(clientHref('explore'))}>Find support workers</ActionLink>
        </div>
      </section>
    </div>
  );
}

/* ── Page ────────────────────────────────────────────────────────────── */

function Ghost() {
  const { panel } = usePanel();
  const body = CLIENT
    ? { bookings: <ClientBookings />, explore: <Explore />, clients: <ClientTeam />, messages: <ClientMessages /> }[PAGE]
    : { bookings: <Bookings />, explore: <Explore />, clients: <Clients />, messages: <Messages /> }[PAGE];
  return (
    <AppShell layout={PAGE === 'messages' ? 'full' : 'page'} className={PAGE === 'messages' ? 'pg-msg-shell' : undefined} nav={CLIENT ? <ClientNav current={PAGE} /> : <Day0Nav current={PAGE} />} panel={panel && <PanelHost />} fab={PAGE === 'messages' ? undefined : <HelpButton />}>
      {body}
    </AppShell>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <PanelProvider>
        <Ghost />
      </PanelProvider>
    </ToastProvider>
  </StrictMode>,
);
