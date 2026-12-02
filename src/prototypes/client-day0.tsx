/*
 * Prototype: client Day 0 dashboard (Figma: Client flow → Day 0 Dashboard).
 * Same layout and styles as the worker Day 0: budget, ways to find support,
 * suggested workers, an empty schedule and the Get started panel.
 * ?welcome=1 opens the welcome dialog (straight after onboarding).
 */
import { StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { ActionLink, AppShell, Button, SidePanel, StatTile, StatTiles, Tag, Timeline, ToastProvider, useToast, EmptyState } from '../index';
import { CIMG, connectToast, PostRequest, RequestConnection, WelcomeDialog, WORKERS, WorkerCard } from './client-workers';
import { HelpButton, PanelProvider } from './panels';
import { ClientNav, I, useUrl } from './shared';
import './pages.css';

/** Going to Explore from here shows the "Two ways to find support" dialog first. */
const toExplore = { render: <a href="/client-explore.html?intro=1" />, nativeButton: false } as const;
const toProfile = { render: <a href="/client-profile.html" />, nativeButton: false } as const;

/* ── Get started panel ───────────────────────────────────────────────── */

const STEPS: { title: string; time: string; body: string; action: ReactNode; required?: boolean }[] = [
  { title: 'Set up your support plan', time: 'Takes 8 mins', body: 'Your plan will include important personal and safety information about you and your working environment. It will only be shared with your support workers.', action: <ActionLink>Set up</ActionLink>, required: true },
  { title: 'Add your financial details', time: 'Takes 5 mins', body: 'Complete your financial details to let us know how you will fund your support.', action: <ActionLink>Add funding</ActionLink>, required: true },
  { title: 'Complete profile', time: 'Takes 12 mins', body: 'Add a profile photo or avatar, personal details, short bio, availability, values and interests. The more detail you share, the better the workers can get to know you.', action: <ActionLink {...toProfile}>Complete profile</ActionLink> },
];

function GetStarted() {
  return (
    <SidePanel.Root label="Get started" className="d0-panel cd-panel">
      <SidePanel.Section>
        <div className="d0-gs-head">
          <h2 className="d0-gs-title">Get started</h2>
          <p className="pg-label">Tell us about yourself and the support you need, so we can recommend the right workers for you.</p>
        </div>
      </SidePanel.Section>
      <SidePanel.Section>
        <h3 className="d0-steps-label">Next steps</h3>
        <ol className="d0-steps">
          {STEPS.map((s) => (
            <li key={s.title}>
              <div className="d0-step-meta">
                {s.required && <Tag tone="neutral">Required</Tag>}
                <span className="d0-time">
                  <I.clock size={14} /> {s.time}
                </span>
              </div>
              <h4 className="d0-step-title">
                <I.circle size={14} className="d0-step-dot" /> {s.title}
              </h4>
              <p className="d0-step-body">{s.body}</p>
              {s.action}
            </li>
          ))}
        </ol>
      </SidePanel.Section>
    </SidePanel.Root>
  );
}

/* ── Budget ──────────────────────────────────────────────────────────── */

function Budget() {
  return (
    <section className="pg-section" aria-labelledby="budget-title">
      <h2 id="budget-title" className="pg-section-title">
        My Hireup Budget
      </h2>
      <div className="d0-card cd-budget">
        <p className="cd-budget-month">
          <span>November budget · 7 November</span>
          <span>Resets 1 December</span>
        </p>
        <div>
          <p className="cd-budget-left">
            <strong>$4,000.00</strong> left this month
          </p>
          <p className="cd-budget-used">You’ve used $0 of your $4,000 monthly budget</p>
        </div>
        <div className="cd-bar" role="img" aria-label="$0 used, $0 booked, $4,000 free to book" />
        <div className="cd-budget-foot">
          <ul className="cd-legend">
            <li>
              <span className="cd-dot" data-kind="used" />
              $0 used
            </li>
            <li>
              <span className="cd-dot" data-kind="booked" />
              <span>
                $0 booked
                <small>Upcoming shifts</small>
              </span>
            </li>
            <li>
              <span className="cd-dot" data-kind="free" />
              $4,000 free to book
            </li>
          </ul>
          <Tag>
            <I.tick size={12} /> Ready to book
          </Tag>
        </div>
      </div>
    </section>
  );
}

/* ── Ways to find support (same card as the worker Day 0 promos) ─────── */

function Way({ img, title, children, action }: { img: string; title: string; children: ReactNode; action: ReactNode }) {
  return (
    <section className="d0-card d0-promo">
      <img src={`${CIMG}${img}`} alt="" className="d0-promo-img" />
      <div className="d0-promo-body">
        <h2 className="d0-promo-title">{title}</h2>
        <p>{children}</p>
        {action}
      </div>
    </section>
  );
}

/* ── Page ────────────────────────────────────────────────────────────── */

function ClientDay0() {
  const toast = useToast();
  const url = useUrl();
  const welcome = url.has('welcome');
  const connect = WORKERS.find((w) => w.id === url.get('connect')) ?? null;
  const post = url.has('post');
  const four = ['jessica', 'tom', 'miriam', 'liam'].map((id) => WORKERS.find((w) => w.id === id)!);
  return (
    <AppShell className="cd-page" nav={<ClientNav current="home" />} panel={<GetStarted />} fab={<HelpButton />}>
      <h1 className="pg-display">Welcome to Hireup, Lily.</h1>

      <Budget />

      <div className="d0-stack">
        <Way img="browse.png" title="Browse workers" action={<ActionLink {...toExplore}>Browse workers</ActionLink>}>
          See workers matched to the needs in your profile, and choose who you’d like to connect with.
        </Way>
        <Way img="invite.png" title="Invite a worker you know" action={<ActionLink>Invite a worker</ActionLink>}>
          Already have someone you trust? Invite them to join, and we’ll handle the bookings and payments.
        </Way>
        <Way img="post.png" title="Post a request" action={<ActionLink onClick={() => url.set({ post: '1' })}>Post a request</ActionLink>}>
          Tell us what you need help with. We’ll use your profile to find suitable workers, and you’ll hear from the ones who are free.
        </Way>
      </div>

      <section className="pg-section" aria-labelledby="explore-title">
        <div>
          <h2 id="explore-title" className="pg-section-title">
            Explore
          </h2>
          <p className="pg-label">We’ve picked a few support workers for you, based on what you’ve told us.</p>
        </div>
        <aside className="cd-control">
          <I.shield size={20} />
          <div>
            <p className="cd-control-title">You’re in control of who contacts you</p>
            <p>Workers can not message you unless you reach out first or post a request.</p>
          </div>
        </aside>
        <div className="cd-workers">
          {four.map((w) => (
            <WorkerCard key={w.id} w={w} onExpress={() => url.set({ connect: w.id })} />
          ))}
        </div>
        <Button variant="primary" size="sm" className="ex-center" {...toExplore}>
          View 25+ more
        </Button>
      </section>

      <section className="pg-section" aria-labelledby="upcoming-title">
        <h2 id="upcoming-title" className="pg-section-title">
          Upcoming
        </h2>
        <StatTiles>
          <StatTile tone="success" value={0} label="Confirmed sessions" hint="Sessions your workers have confirmed." />
          <StatTile tone="pending" value={0} label="Pending sessions" hint="Waiting for a worker to accept." />
        </StatTiles>
      </section>
      <section aria-label="Your schedule">
        <Timeline.Root>
          <Timeline.Day weekday="Tue" day={2} label="Today" today>
            <EmptyState
              icon={<I.person size={28} />}
              title="No sessions booked yet"
              description="When you book a support worker, your upcoming sessions will show up here."
              action={<ActionLink {...toExplore}>Find support workers</ActionLink>}
            />
          </Timeline.Day>
        </Timeline.Root>
      </section>

      {welcome && (
        <WelcomeDialog
          onClose={() => {
            url.set({ welcome: null });
          }}
        />
      )}
      {connect && <RequestConnection w={connect} onClose={() => url.set({ connect: null })} onSent={() => toast.add(connectToast(connect, '/client-messages-new.html'))} />}
      {post && (
        <PostRequest
          onClose={() => {
            url.set({ post: null, summary: null });
          }}
          onSubmitted={() => toast.add({ title: 'Request posted', description: 'Suitable workers will see it and get in touch.', type: 'success' })}
        />
      )}
    </AppShell>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <PanelProvider>
        <ClientDay0 />
      </PanelProvider>
    </ToastProvider>
  </StrictMode>,
);
