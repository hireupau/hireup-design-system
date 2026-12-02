/*
 * Prototype: client Bookings (Figma: Bookings-integrated cal, client side).
 * Gaps in support, the week calendar as the client sees it, and invite.
 */
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ActionLink, AppShell, Avatar, CalendarLegend, DateRangeSwitcher, ListGroup, ListRow, SegmentedControl, SyncStatus, ToastProvider, WeekCalendar, type CalendarDay, type CalendarEvent } from '../index';
import { CIMG } from './client-workers';
import { ClientLifeNav } from './client-inlife';
import { HelpButton, PanelProvider } from './panels';
import { clientHref, I, PEOPLE } from './shared';
import './pages.css';

const WEEKS = ['16 Nov – 22 Nov', '23 Nov – 29 Nov', '30 Nov – 6 Dec'];
const toExplore = { render: <a href={clientHref('explore')} />, nativeButton: false } as const;

function Bookings() {
  const [week, setWeek] = useState(1);
  const days: CalendarDay[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((weekday, i) => ({ weekday, day: 23 + i, available: [9, 17] as [number, number], today: week === 1 && i === 1 }));
  const events: CalendarEvent[] =
    week === 1
      ? [
          { day: 1, start: 10, end: 12, title: 'Jessica M.', time: '10am – 12pm', detail: 'Your weekly outing', kind: 'confirmed', source: 'Your support worker' },
          { day: 2, start: 9, end: 11.5, title: 'Tom G.', time: '9am – 11.30am', detail: 'Doctor’s appointment transport', kind: 'confirmed', source: 'Your support worker' },
          { day: 2, start: 12, end: 15, title: 'Liam W.', time: '12 – 3pm', detail: 'Lunch at home, waiting for Liam to accept', kind: 'pending', source: 'Awaiting response' },
          { day: 3, start: 9, end: 11, title: 'Jessica M.', time: '9am – 11am', detail: 'Your weekly hangout', kind: 'confirmed', source: 'Your support worker' },
          { day: 3, start: 14, end: 15, title: 'John B.', time: '2 – 2:15pm', detail: 'Meet & Greet call', kind: 'confirmed', source: 'Free intro call' },
        ]
      : [];
  return (
    <AppShell className="cd-page" nav={<ClientLifeNav current="bookings" />} fab={<HelpButton />}>
      <h1 className="pg-display">Bookings</h1>

      <ListGroup>
        <ListRow leading={<Avatar src={`${CIMG}jessica.png`} fallback="JM" alt="" size="lg" shape="arch" />} title="Jessica is your only support on Tuesday mornings" description="If she’s sick, no one’s lined up. Find a back-up who can meet you first." action={<ActionLink {...toExplore}>Find a backup</ActionLink>} />
        <ListRow leading={<Avatar src={`${PEOPLE}david.png`} fallback="DA" alt="" size="lg" shape="arch" />} title="David is on leave from 10 December for 3 weeks" description="Your Wednesday afternoons will be uncovered. Find someone now, while there’s plenty of time." action={<ActionLink {...toExplore}>Find a replacement</ActionLink>} />
        <ListRow leading={<Avatar src={`${PEOPLE}james.png`} fallback="MC" alt="" size="lg" shape="arch" />} title="Mondays aren’t covered" description="Your routine includes personal care, 9-5pm. 4 people nearby could cover it." action={<ActionLink {...toExplore}>See who’s free</ActionLink>} />
      </ListGroup>

      <section className="pg-section" aria-labelledby="calendar-title">
        <div className="pg-stack">
          <h2 id="calendar-title" className="pg-section-title">
            Calendar
          </h2>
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
              <CalendarLegend items={[['confirmed', 'Confirmed'], ['pending', 'Awaiting response'], ['cancelled', 'Cancelled'], ['available', 'Your usual support times']]} />
            </div>
          </div>
          <WeekCalendar days={days} events={events} now={week === 1 ? 12.5 : undefined} />
        </div>
      </section>

      <ListGroup>
        <ListRow leading={<img src={`${CIMG}invite.png`} alt="" className="ci-thumb" />} title="Invite a worker you know" description="Already have someone you trust? Invite them to join, and we’ll handle the bookings and payments." action={<ActionLink arrow={false}>Invite a worker</ActionLink>} />
      </ListGroup>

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
