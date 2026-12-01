/*
 * Prototype: Bookings (Figma: Bookings-integrated cal). Clicking a booking in
 * the calendar opens it in the side panel.
 */
import { StrictMode, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ActionLink,
  AppShell,
  Avatar,
  Button,
  CalendarLegend,
  Card,
  DateRangeSwitcher,
  IconBadge,
  ListGroup,
  ListRow,
  PromptCard,
  SegmentedControl,
  StatBar,
  SyncStatus,
  Tag,
  ToastProvider,
  WeekCalendar,
  type CalendarDay,
  type CalendarEvent,
} from '../index';
import { HelpButton, PanelHost, PanelProvider, usePanel, type PanelSpec } from './panels';
import { I, Nav, PEOPLE } from './shared';
import './pages.css';

const WEEKS = ['16 Nov – 22 Nov', '23 Nov – 29 Nov', '30 Nov – 6 Dec'];

function Bookings() {
  const { panel, open } = usePanel();
  const [week, setWeek] = useState(1);
  const [dismissed, setDismissed] = useState<string[]>([]);
  const days: CalendarDay[] = [
    { weekday: 'Mon', day: 23, available: [9, 17] },
    { weekday: 'Tue', day: 24, available: [9, 17], today: week === 1 },
    { weekday: 'Wed', day: 25, available: [9, 17] },
    { weekday: 'Thu', day: 26, available: [9, 17] },
    { weekday: 'Fri', day: 27, available: [9, 17] },
    { weekday: 'Sat', day: 28, available: null },
    { weekday: 'Sun', day: 29, available: null },
  ];
  const go = (id: string) => () => open({ type: 'booking', id });
  const show = (p: PanelSpec) => () => open(p);
  const events: CalendarEvent[] =
    week === 1
      ? [
          { day: 0, start: 10, end: 14, title: 'Leila L', time: '10am – 2pm', detail: 'Weekly outing', kind: 'confirmed', onClick: go('leilaMon') },
          { day: 0, start: 15.5, end: 17, title: 'Jackson G', time: '3:30pm – 5pm', detail: 'Weekly outing', kind: 'confirmed', onClick: go('jackson') },
          { day: 1, start: 10, end: 12, title: 'David', time: '10am – 12pm', detail: 'Weekly outing', kind: 'confirmed', onClick: go('david') },
          { day: 1, start: 15, end: 17, title: 'Tom W', time: '3 – 5pm', detail: 'Cancelled', kind: 'cancelled', onClick: show({ type: 'cancelled' }) },
          { day: 2, start: 9, end: 11.5, title: 'Leila L', time: '9am – 11:30am', detail: 'Help getting ready for a new job', kind: 'confirmed', onClick: go('leila') },
          { day: 2, start: 13, end: 16, title: 'Omar R', time: '1pm – 4pm', detail: 'Weekly hangout', kind: 'confirmed', onClick: go('omar') },
          { day: 3, start: 8.5, end: 10, title: 'Fitness', time: '8:30am – 10am', kind: 'personal', onClick: show({ type: 'personal' }) },
          { day: 3, start: 10, end: 12.5, title: 'Luke C', time: '10am – 12:30pm', detail: 'Weekly hangout', kind: 'confirmed', onClick: go('luke') },
          { day: 3, start: 15, end: 17, title: 'Omar R', time: '3pm – 5pm', detail: 'Social afternoon', kind: 'pending', onClick: go('omar2') },
          { day: 4, start: 9, end: 11, title: 'Oliver B', time: '9am – 11am', detail: 'Weekly hangout', kind: 'confirmed', onClick: go('oliver') },
          { day: 4, start: 13, end: 17, title: 'Available', time: '1pm – 5pm', kind: 'gap', onClick: show({ type: 'gap', id: 'fri' }) },
        ]
      : [];
  const notices: { id: string; leading: ReactNode; tag?: ReactNode; title: string; body: string; action?: ReactNode; dismiss?: boolean }[] = [
    { id: 'lily', leading: <Avatar src={`${PEOPLE}lily.png`} fallback="LI" alt="" size="lg" />, title: 'Lily is looking for support Friday 1–5pm, when you’re free', body: 'See if you’re a good fit and earn up to $205.24.', action: <ActionLink onClick={show({ type: 'request', id: 'lily' })}>Find work</ActionLink> },
    { id: 'luke', leading: <Avatar src={`${PEOPLE}luke.png`} fallback="LC" alt="" size="lg" />, title: 'Move your personal event an hour earlier to unlock 2 extra hours with Luke C', body: 'Shuffle your calendar and earn up to $156.55 more.', action: <ActionLink onClick={show({ type: 'shuffle' })}>Find work</ActionLink> },
    { id: 'tom', leading: <IconBadge tone="danger"><I.calendarX /></IconBadge>, tag: <Tag tone="danger">Cancellation</Tag>, title: 'Tom W. has cancelled your booking.', body: 'Tuesday 24th, 3-5pm.', dismiss: true },
    { id: 'liam', leading: <Avatar src={`${PEOPLE}liam.png`} fallback="LO" alt="" size="lg" />, tag: <Tag>Meet & Greet</Tag>, title: 'Liam O. has confirmed your Virtual Meet & Greet session.', body: 'Meet & Greet (15min video call) confirmed for Thursday 10th, 2pm.', dismiss: true },
    { id: 'priya', leading: <Avatar fallback="PK" alt="" size="lg" />, tag: <Tag>Meet & Greet</Tag>, title: 'Priya K wants to set up a Virtual Meet & Greet session.', body: 'Invitation for a Meet & Greet (15 minute video call) for Fri 30 Dec, 1pm', action: <ActionLink onClick={show({ type: 'meetGreet' })}>Review</ActionLink> },
  ].filter((n) => !dismissed.includes(n.id));

  return (
    <AppShell nav={<Nav current="bookings" />} panel={panel && <PanelHost />} fab={<HelpButton />}>
      <h1 className="pg-display">Bookings</h1>
      <div className="pg-stack">
        <StatBar
          aria-label="Earnings"
          items={[
            { caption: 'Confirmed this week', value: '$435.55', action: <ActionLink onClick={show({ type: 'invoices' })}>View invoices</ActionLink> },
            { caption: 'You could earn up to', value: '+$337.20', action: <ActionLink onClick={show({ type: 'gaps' })}>Fill 3 open gaps</ActionLink> },
            { caption: 'Your level', value: 'Level 2: $51.31/hr', action: <ActionLink onClick={show({ type: 'level' })}>Progress to Level 3</ActionLink> },
          ]}
        />
        <PromptCard
          leading={<IconBadge><I.calendar /></IconBadge>}
          title="Is your availability up to date?"
          description="Clients search by availability, so keeping it current means you won’t miss out on jobs."
          action={
            <Button variant="primary" size="sm" onClick={show({ type: 'availability' })}>
              Update availability
            </Button>
          }
        />
      </div>
      <section className="pg-section" aria-labelledby="notifications-title">
        <h2 id="notifications-title" className="pg-section-title">Notifications</h2>
        {notices.length ? (
          <ListGroup>
            {notices.map((n) => (
              <ListRow
                key={n.id}
                leading={n.leading}
                tag={n.tag}
                title={n.title}
                description={n.body}
                action={
                  n.dismiss ? (
                    <ActionLink arrow={false} onClick={() => setDismissed((d) => [...d, n.id])}>
                      Dismiss
                    </ActionLink>
                  ) : (
                    n.action
                  )
                }
              />
            ))}
          </ListGroup>
        ) : (
          <Card>You're all caught up.</Card>
        )}
      </section>
      <section className="pg-section" aria-labelledby="calendar-title">
        <div className="pg-stack">
          <h2 id="calendar-title" className="pg-section-title">Calendar</h2>
          <SyncStatus icon={<I.calendar size={14} />} source="Connected with Google Calendar" updated="Last updated: 10:10am" />
        </div>
        <div className="pg-calendar-card">
          <div className="pg-calendar-toolbar">
            <DateRangeSwitcher label={WEEKS[week]} onPrevious={() => setWeek((w) => Math.max(0, w - 1))} onNext={() => setWeek((w) => Math.min(WEEKS.length - 1, w + 1))} />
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
          <WeekCalendar days={days} events={events} now={week === 1 ? 10.1 : undefined} />
        </div>
      </section>
    </AppShell>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <PanelProvider>
        <Bookings />
      </PanelProvider>
    </ToastProvider>
  </StrictMode>,
);
