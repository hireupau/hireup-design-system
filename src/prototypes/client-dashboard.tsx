/*
 * Prototype: client dashboard, in-life (Figma: Client - Dashboard day 1 / day 2).
 * ?day=2 shows a client with bookings and budget spent; day 1 (default) a
 * client who has just posted a request. ?responses=1 opens the responses,
 * ?budget=1 the budget.
 */
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ActionLink, AppShell, Avatar, BookingCard, Button, IconBadge, ListGroup, ListRow, StatTile, StatTiles, Tag, Timeline, ToastProvider, useToast, Textarea, EmptyState } from '../index';
import { acceptToast, CIMG, WorkerProfile, workerById, type Worker } from './client-workers';
import { BudgetCard, BudgetSheet, BUDGET_NEW, BUDGET_TRACKING, ClientLifeNav, HOURS_NOTE, ResponsesSheet, trackingBand } from './client-inlife';
import { HelpButton, PanelProvider } from './panels';
import { ClientPanelHost, ClientPanelProvider, useClientPanel } from './client-panels';
import { clientHref, clientStage, I, PEOPLE, useUrl } from './shared';
import './pages.css';

const toExplore = { render: <a href={clientHref('explore')} />, nativeButton: false } as const;
const toBookings = { render: <a href={clientHref('bookings')} />, nativeButton: false } as const;

const FACES = ['Great', 'Okay', 'Worried', 'Tired', 'Not great'];
const MOUTHS = ['M8 13.5c1.5 3 6.5 3 8 0z', 'M8.5 14.5c1.5 1.5 5.5 1.5 7 0', 'M9 15.5h6', 'M10 15.5a2 2 0 0 0 4 0a2 2 0 0 0-4 0', 'M8.5 16c1.5-2 5.5-2 7 0'];

/** Outline face, one per mood. */
function Face({ i }: { i: number }) {
  const tired = i === 3;
  return (
    <svg width={28} height={28} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" aria-hidden>
      <circle cx="12" cy="12" r="9" />
      {tired ? <path d="M8 10h2.5M13.5 10H16" /> : <path d="M9 10v.5M15 10v.5" strokeWidth={2} />}
      <path d={MOUTHS[i]} />
    </svg>
  );
}

/** Before-session check-in: a face and an optional note, sent to the worker. */
function CheckIn() {
  const toast = useToast();
  const [face, setFace] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  if (sent)
    return (
      <div className="ci-checkin" role="status">
        <p className="ci-checkin-title">Sent to Jessica</p>
        <p className="pg-label">She’ll see how you’re going before your session.</p>
      </div>
    );
  return (
    <form
      className="ci-checkin"
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true);
        toast.add({ title: 'Check-in sent to Jessica', type: 'success' });
      }}
    >
      <div>
        <p className="ci-checkin-title">Quick check-in before your session</p>
        <p className="pg-label">Tap a face so your support worker knows how you’re going.</p>
      </div>
      <div className="ci-faces" role="radiogroup" aria-label="How are you going?">
        {FACES.map((f, i) => (
          <button key={f} type="button" role="radio" aria-checked={face === f} className="ci-face ds-focus-ring" onClick={() => setFace(f)}>
            <span className="ci-face-icon">
              <Face i={i} />
            </span>
            {f}
          </button>
        ))}
      </div>
      <label className="im-field">
        <span>
          Add a note <small className="ci-optional">(optional)</small>
        </span>
        <Textarea rows={2} />
      </label>
      <div className="ci-checkin-foot">
        <button type="submit" className="ds-action-link ci-send ds-focus-ring">
          Send to Jessica <I.send size={14} style={{ transform: 'rotate(90deg)' }} />
        </button>
      </div>
    </form>
  );
}

function Dashboard() {
  const day2 = clientStage() === 'connected';
  const toast = useToast();
  const url = useUrl();
  const responses = url.has('responses');
  const budget = url.has('budget');
  const profile = workerById(url.get('worker'));
  const [accepted, setAccepted] = useState<string[]>([]);
  const accept = (w: Worker) => {
    setAccepted((a) => [...a, w.id]);
    toast.add(acceptToast(w, clientHref('messages')));
  };
  const liam = workerById('liam')!;
  const { panel, open } = useClientPanel();

  return (
    <AppShell className="cd-page" nav={<ClientLifeNav current="home" />} panel={panel && <ClientPanelHost />} fab={<HelpButton />}>
      <h1 className="pg-display">Good morning, Lily.</h1>

      <section className="pg-section" aria-labelledby="budget-title">
        <div className="ex-section-head">
          <h2 id="budget-title" className="pg-section-title">
            My Hireup Budget
          </h2>
          {day2 && <ActionLink onClick={() => url.set({ budget: '1' })}>View budget</ActionLink>}
        </div>
        {day2 ? (
          <>
            <BudgetCard b={BUDGET_TRACKING} band={trackingBand(<ActionLink {...toExplore}>Explore support</ActionLink>)} />
            <p className="ci-note">{HOURS_NOTE}</p>
          </>
        ) : (
          <BudgetCard b={BUDGET_NEW} band={{ title: 'No support used yet this month.', text: 'Once your first session is done, you’ll see how your budget is tracking.', action: <ActionLink {...toExplore}>Explore support</ActionLink> }} />
        )}
      </section>

      <section className="pg-section" aria-labelledby="notifications-title">
        <h2 id="notifications-title" className="pg-section-title">
          Notifications
        </h2>
        <ListGroup>
          {day2 ? (
            <>
              <ListRow
                leading={<Avatar src={liam.photo} fallback="LO" alt="" size="lg" shape="arch" />}
                tag={<Tag>Meet & Greet</Tag>}
                title="Liam O. has confirmed your Meet & Greet session."
                description="15min video Meet & Greet confirmed for Thursday 2pm."
                action={<ActionLink onClick={() => open({ type: 'booking', id: 'liam-mg' })}>View booking</ActionLink>}
              />
              <ListRow
                leading={
                  <IconBadge tone="danger">
                    <I.calendarX />
                  </IconBadge>
                }
                tag={<Tag tone="danger">Cancellation</Tag>}
                title="Tess B. has cancelled your booking."
                description="She is unable to make next weeks Tuesday 2-4pm session."
                action={<ActionLink onClick={() => open({ type: 'replacement' })}>Find replacement</ActionLink>}
              />
            </>
          ) : (
            <>
              <ListRow
                leading={
                  <span className="ci-stack" aria-hidden>
                    <img src={`${CIMG}tom.png`} alt="" />
                    <img src={`${CIMG}jessica.png`} alt="" />
                    <img src={`${CIMG}sasha.png`} alt="" />
                  </span>
                }
                tag={<Tag>Support request</Tag>}
                title="7 new support workers to review"
                description="These people have responded to your request. We have sorted them by how well they fit your profile."
                action={<ActionLink onClick={() => url.set({ responses: '1' })}>Review workers</ActionLink>}
              />
              <ListRow
                leading={<Avatar src={liam.photo} fallback="LO" alt="" size="lg" shape="arch" />}
                tag={<Tag>Expression of interest</Tag>}
                title="Liam O. has expressed interest in connecting"
                description="Need extra support to build out your team? Review Liam’s profile to see if he is a good fit."
                action={<ActionLink onClick={() => url.set({ worker: liam.id })}>View profile</ActionLink>}
              />
            </>
          )}
        </ListGroup>
      </section>

      <section className="pg-section" aria-labelledby="upcoming-title">
        <h2 id="upcoming-title" className="pg-section-title">
          Upcoming
        </h2>
        <StatTiles>
          <StatTile tone="success" value={day2 ? 3 : 0} label="Confirmed sessions" hint="Sessions your workers have confirmed." />
          <StatTile tone="pending" value={day2 ? 1 : 0} label={day2 ? 'Pending session' : 'Pending sessions'} hint="Waiting for a worker to accept." />
        </StatTiles>
      </section>
      <section aria-label="Your schedule">
        {day2 ? (
          <Timeline.Root>
            <Timeline.Day weekday="Tue" day={24} label="Today" today>
              <BookingCard
                featured
                photo={`${CIMG}jessica.png`}
                initials="JM"
                when="Every Tuesday, 10:00am - 12:00pm"
                title="Weekly outing with Jessica"
                detail={
                  <>
                    123 Some St, Redfern
                    <br />
                    <ActionLink arrow={false} className="ci-notes-link" onClick={() => open({ type: 'notes' })}>
                      Review Jessica’s case notes from last session
                    </ActionLink>
                  </>
                }
                action={<ActionLink onClick={() => open({ type: 'booking', id: 'jessica-tue' })}>See booking</ActionLink>}
              />
              <CheckIn />
            </Timeline.Day>
            <Timeline.Day weekday="Wed" day={25} label="Tomorrow">
              <BookingCard photo={`${CIMG}tom.png`} initials="TG" when="9:00 – 11:30am · Marrickville" title="Weekly doctor’s appointment transport with Tom" action={<ActionLink onClick={() => open({ type: 'booking', id: 'tom-wed' })}>See booking</ActionLink>} />
              <BookingCard pending photo={`${CIMG}liam.png`} initials="LW" when="12:00 – 3:00pm · Marrickville" title="Lunch at home with Liam" action={<ActionLink onClick={() => open({ type: 'booking', id: 'liam-lunch' })}>See booking</ActionLink>} />
            </Timeline.Day>
            <Timeline.Day weekday="Thu" day={26} label="Thursday">
              <BookingCard photo={`${CIMG}jessica.png`} initials="JM" when="9:00 – 11:00am · Marrickville" title="Weekly hangout with Jessica" action={<ActionLink onClick={() => open({ type: 'booking', id: 'jessica-thu' })}>See booking</ActionLink>} />
              <BookingCard photo={`${PEOPLE}john.png`} initials="JB" when="2:00pm – 2:15pm · Online" title="Meet & Greet (15min online call) with John" action={<ActionLink onClick={() => open({ type: 'booking', id: 'john-mg' })}>See booking</ActionLink>} />
            </Timeline.Day>
          </Timeline.Root>
        ) : (
          <Timeline.Root>
            <Timeline.Day weekday="Tue" day={7} label="Today" today>
              <EmptyState
                icon={<I.person size={28} />}
                title="No sessions booked yet"
                description="When you book a support worker, your upcoming sessions will show up here."
                action={<ActionLink {...toExplore}>Find support workers</ActionLink>}
              />
            </Timeline.Day>
          </Timeline.Root>
        )}
        <div className="pg-cta-row">
          <Button variant="primary" size="lg" {...toBookings}>
            See full schedule
          </Button>
        </div>
      </section>

      {responses && (
        <ResponsesSheet
          onClose={() => url.set({ responses: null })}
          onView={(w) => url.set({ worker: w.id })}
          onAccept={accept}
          accepted={accepted}
        />
      )}
      {budget && <BudgetSheet onClose={() => url.set({ budget: null })} />}
      {profile && (
        <WorkerProfile
          w={profile}
          onClose={() => url.set({ worker: null })}
          connectLabel="Accept"
          onConnect={() => {
            accept(profile);
            url.set({ worker: null });
          }}
        />
      )}
    </AppShell>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <PanelProvider>
        <ClientPanelProvider>
          <Dashboard />
        </ClientPanelProvider>
      </PanelProvider>
    </ToastProvider>
  </StrictMode>,
);
