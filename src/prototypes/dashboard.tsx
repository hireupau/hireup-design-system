/*
 * Prototype: the support worker's dashboard (Figma: Dashboard In-Life and
 * Dashboard Side bar). "See booking" opens the booking in the side panel,
 * and the page moves over to sit beside it.
 */
import { StrictMode, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ActionLink,
  AppShell,
  Avatar,
  BookingCard,
  Button,
  Callout,
  Card,
  IconBadge,
  IconToggle,
  ListGroup,
  ListRow,
  PillToggleGroup,
  StatBar,
  StatTile,
  StatTiles,
  Tag,
  Timeline,
  ToastProvider,
  useToast,
  type TagTone,
  Textarea,
} from '../index';
import { BOOKINGS, HelpButton, PanelHost, PanelProvider, usePanel, type PanelSpec } from './panels';
import { byId, MeetGreet } from './inlife-clients';
import { I, Nav, PEOPLE } from './shared';
import './pages.css';

type Notice = { id: string; leading: ReactNode; tag?: { tone: TagTone; text: string }; title: string; body: string; action: string; dismiss?: boolean; panel?: PanelSpec; onAction?: () => void };

const NOTICES: Notice[] = [
  { id: 'cpr', leading: <IconBadge><I.file /></IconBadge>, title: 'Your CPR certificate expires in 28 days', body: 'Upload your renewal by 25 November to keep getting booked.', action: 'Upload renewal', panel: { type: 'renewal' } },
  { id: 'demand', leading: <Avatar src={`${PEOPLE}marrickville-worker.png`} fallback="MV" alt="" size="lg" shape="arch" />, tag: { tone: 'success', text: 'High demand near you' }, title: 'Transport support is in demand in Marrickville', body: "Workers with a driver's licence book 40% more jobs here.", action: 'Add licence', panel: { type: 'licence' } },
  { id: 'quick', leading: <IconBadge><I.calendar /></IconBadge>, tag: { tone: 'success', text: 'Quick Job' }, title: 'Earn $102.62 on Thursday', body: 'Community access · 1pm – 3pm · 2.1 km away · Fits your free time.', action: 'View request', panel: { type: 'request', id: 'quick' } },
  { id: 'cancel', leading: <IconBadge tone="danger"><I.calendarX /></IconBadge>, tag: { tone: 'danger', text: 'Cancellation' }, title: 'Tom W. has cancelled your booking.', body: 'Tuesday 24th, 3-5pm.', action: 'Dismiss', dismiss: true },
];

/** After a client asks for a Meet & Greet (Figma: In life after meet and greet has been requested). ?mg=1 shows it, ?mg=review also opens the request. */
const MG_PARAM = new URLSearchParams(location.search).get('mg');

function Notifications() {
  const { open } = usePanel();
  const toast = useToast();
  const lily = byId('lily')!;
  const [review, setReview] = useState(MG_PARAM === 'review');
  const mgNotice: Notice = {
    id: 'mg',
    leading: <Avatar src={`${PEOPLE}lily.png`} fallback="LG" alt="" size="lg" shape="arch" />,
    tag: { tone: 'success', text: 'New connection' },
    title: 'Lily has requested a Virtual Meet & Greet',
    body: 'Everyday support, social outings · 1 hr/wk · Meet & Greet (15min video call)',
    action: 'Review',
    onAction: () => setReview(true),
  };
  const [items, setItems] = useState(MG_PARAM ? [mgNotice, ...NOTICES] : NOTICES);
  return (
    <section className="pg-section" aria-labelledby="notifications-title">
      <h2 id="notifications-title" className="pg-section-title">Notifications</h2>
      {items.length === 0 ? (
        <Card>You're all caught up.</Card>
      ) : (
        <ListGroup>
          {items.map((n) => (
            <ListRow
              key={n.id}
              leading={n.leading}
              tag={n.tag && <Tag tone={n.tag.tone}>{n.tag.text}</Tag>}
              title={n.title}
              description={n.body}
              action={
                n.dismiss ? (
                  <ActionLink arrow={false} onClick={() => setItems((all) => all.filter((x) => x.id !== n.id))}>
                    {n.action}
                  </ActionLink>
                ) : (
                  <ActionLink onClick={() => (n.onAction ? n.onAction() : n.panel && open(n.panel))}>{n.action}</ActionLink>
                )
              }
            />
          ))}
        </ListGroup>
      )}
      {review && (
        <MeetGreet
          client={lily}
          onClose={() => {
            setReview(false);
            if (location.search) history.replaceState(null, '', '/dashboard.html?mg=1');
          }}
          onAnswer={(yes) => {
            setItems((all) => all.filter((x) => x.id !== 'mg'));
            toast.add(
              yes
                ? { title: 'Meet & Greet accepted', description: 'Pick a time with Lily in Messages. We’ll send the video link.', type: 'success' }
                : { title: 'Meet & Greet declined', description: 'Lily won’t be told why.', type: 'info' },
            );
          }}
        />
      )}
    </section>
  );
}

function Feedback() {
  const [rating, setRating] = useState<'up' | 'down' | null>(null);
  const [visibility, setVisibility] = useState('private');
  const [notes, setNotes] = useState('');
  const [sent, setSent] = useState(false);
  if (sent) {
    return (
      <Card role="status">
        <p className="pg-feedback-title">Thanks, your notes are saved.</p>
        <p className="pg-label">{visibility === 'team' ? 'Shared with the team supporting Sam.' : 'Only you can see them.'}</p>
      </Card>
    );
  }
  return (
    <Card>
      <form
        className="pg-feedback"
        onSubmit={(e) => {
          e.preventDefault();
          setSent(true);
        }}
      >
        <div className="pg-feedback-head">
          <div>
            <p className="pg-feedback-title">How did it go with Sam yesterday?</p>
            <p className="pg-label">Rate the session and add your notes.</p>
          </div>
          <div className="pg-thumbs" role="group" aria-label="Rate the session">
            <IconToggle aria-label="It went well" pressed={rating === 'up'} onPressedChange={(on) => setRating(on ? 'up' : null)}>
              <I.thumbUp />
            </IconToggle>
            <IconToggle aria-label="It didn't go well" pressed={rating === 'down'} onPressedChange={(on) => setRating(on ? 'down' : null)}>
              <I.thumbUp style={{ transform: 'rotate(180deg)' }} />
            </IconToggle>
          </div>
        </div>
        <label className="ds-visually-hidden" htmlFor="session-notes">
          Session notes
        </label>
        <Textarea id="session-notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
        <div className="pg-feedback-foot">
          <PillToggleGroup
            aria-label="Who can see your notes"
            value={visibility}
            onValueChange={setVisibility}
            items={[
              { value: 'private', label: 'Private', icon: <I.lock /> },
              { value: 'team', label: 'Shared with team', icon: <I.team /> },
            ]}
          />
          <ActionLink type="submit" disabled={!rating && !notes.trim()}>
            Submit
          </ActionLink>
        </div>
      </form>
    </Card>
  );
}

function Dashboard() {
  const { panel, open } = usePanel();
  const see = (id: string) => <ActionLink onClick={() => open({ type: 'booking', id })}>See booking</ActionLink>;
  const b = BOOKINGS;
  return (
    <AppShell nav={<Nav current="home" dot="home" />} panel={panel && <PanelHost />} fab={<HelpButton />}>
      <h1 className="pg-display">Good morning, Jessica.</h1>
      <StatBar
        aria-label="Earnings"
        items={[
          { caption: 'Confirmed this week', value: '$435.55', action: <ActionLink onClick={() => open({ type: 'invoices' })}>View invoices</ActionLink> },
          { caption: 'You could earn up to', value: '+$337.20', action: <ActionLink onClick={() => open({ type: 'gaps' })}>Fill 3 open gaps</ActionLink> },
          { caption: 'Your level', value: 'Level 2: $51.31/hr', action: <ActionLink onClick={() => open({ type: 'level' })}>Progress to Level 3</ActionLink> },
        ]}
      />
      <Notifications />
      <section className="pg-section" aria-labelledby="upcoming-title">
        <h2 id="upcoming-title" className="pg-section-title">Upcoming</h2>
        <StatTiles>
          <StatTile tone="success" value={5} label="Confirmed sessions" hint="Sessions confirmed by clients this week." />
          <StatTile tone="pending" value={1} label="Pending session" hint="Waiting for the client to confirm." />
          <StatTile tone="accent" value={1} label="Gap to fill" hint="Free time that matches open requests near you." />
        </StatTiles>
      </section>
      <section aria-label="Your schedule">
        <Timeline.Root>
          <Timeline.Day weekday="Tue" day={24} label="Today" today>
            <BookingCard featured photo={b.david.photo} initials="DA" when="Every Tuesday, 10:00am - 12:00pm" title="Weekly outing with David" detail="123 Some St, Redfern" action={see('david')} />
            <Feedback />
          </Timeline.Day>
          <Timeline.Day weekday="Wed" day={25} label="Tomorrow">
            <BookingCard photo={b.leila.photo} initials="LL" when="9:00am – 11:30am · Marrickville" title="Leila L — Help getting ready for a new job" action={see('leila')} />
            <BookingCard photo={b.omar.photo} initials="OR" when="1:00pm – 4:00pm · Bondi Junction" title="Omar R — Weekly hangout" action={see('omar')} />
          </Timeline.Day>
          <Timeline.Day weekday="Thu" day={26} label="Thursday">
            <BookingCard photo={b.luke.photo} initials="LC" when="10:00am – 12:30pm · Marrickville" title="Luke C — Weekly hangout" action={see('luke')} />
            <BookingCard pending photo={b.omar2.photo} initials="OR" when="3:00pm – 5:00pm · Bondi Junction" title="Omar R — Social afternoon" action={see('omar2')} />
          </Timeline.Day>
          <Timeline.Day weekday="Fri" day={27} label="Friday">
            <BookingCard photo={b.oliver.photo} initials="OB" when="9:00am – 11:00am · Marrickville" title="Oliver B — Weekly hangout" action={see('oliver')} />
            <Callout title="Earn up to $205.24 on Friday afternoon" description="You're free 1pm – 5pm, and 3 clients near Marrickville need support then." action={<ActionLink onClick={() => open({ type: 'gap', id: 'fri' })}>Fill this gap</ActionLink>} />
          </Timeline.Day>
        </Timeline.Root>
        <div className="pg-cta-row">
          <Button variant="primary" size="lg" render={<a href="/bookings.html" />} nativeButton={false}>
            See full schedule
          </Button>
        </div>
      </section>
    </AppShell>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <PanelProvider>
        <Dashboard />
      </PanelProvider>
    </ToastProvider>
  </StrictMode>,
);
