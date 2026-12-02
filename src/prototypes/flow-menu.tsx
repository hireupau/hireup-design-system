/*
 * Demo flow menu: every prototype screen in order, in two tracks (Worker and
 * Client: onboarding to in-life), chosen by the tabs. Opens from "Flow" in the nav (or the onboarding header).
 * Previous / Next walk the whole flow; [ and ] do the same from the keyboard.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Accordion, ArrowRightIcon, Button, CloseButton } from '../index';

interface FlowStep {
  label: string;
  href: string;
}
interface FlowGroup {
  title: string;
  note: string;
  steps: FlowStep[];
}

export const WORKER_FLOW: FlowGroup[] = [
  {
    title: 'Onboarding',
    note: 'Before sign-in',
    steps: [
      { label: 'Basic details', href: '/onboarding.html#step-1' },
      { label: 'Experience', href: '/onboarding.html#step-2' },
      { label: 'Invite clients', href: '/onboarding.html#step-3' },
      { label: 'Support types', href: '/onboarding.html#step-4' },
      { label: 'Specialised skills', href: '/onboarding.html#step-5' },
      { label: 'Credentials', href: '/onboarding.html#step-6' },
      { label: 'General availability', href: '/onboarding.html#step-7' },
      { label: 'Where you can work', href: '/onboarding.html#step-8' },
      { label: 'Setting up your profile', href: '/onboarding.html#step-9' },
    ],
  },
  {
    title: 'App tour and Day 0',
    note: 'Showing value before approval',
    steps: [
      { label: 'App tour', href: '/day0.html?tour=1' },
      { label: 'Day 0 dashboard', href: '/day0.html' },
      { label: 'Locked client preview', href: '/day0.html?preview=1' },
      { label: 'My Profile, incomplete', href: '/profile-new.html' },
      { label: 'Bookings, empty', href: '/bookings-new.html' },
      { label: 'Explore (locked previews)', href: '/explore-new.html' },
      { label: 'Clients, empty', href: '/clients-new.html' },
      { label: 'Messages, empty', href: '/messages-new.html' },
    ],
  },
  {
    title: 'In-life experience',
    note: 'Approved and working',
    steps: [
      { label: 'Dashboard', href: '/dashboard.html' },
      { label: 'Bookings', href: '/bookings.html' },
      { label: 'Explore', href: '/explore.html' },
      { label: 'Full client profile', href: '/explore.html?client=lily' },
      { label: 'Express interest', href: '/explore.html?interest=lily' },
      { label: 'Interest sent', href: '/explore.html?interest=lily&sent=1' },
      { label: 'My Clients', href: '/clients.html' },
      { label: 'My Profile', href: '/profile.html' },
      { label: 'Edit profile', href: '/profile.html?panel=editProfile' },
      { label: 'Messages', href: '/messages.html' },
    ],
  },
  {
    title: 'Meet & Greet',
    note: 'A client wants to meet you',
    steps: [
      { label: 'Meet & Greet requested', href: '/dashboard.html?mg=1' },
      { label: 'Meet & Greet request', href: '/dashboard.html?mg=review' },
    ],
  },
];


export const CLIENT_FLOW: FlowGroup[] = [
  {
    title: 'Onboarding',
    note: 'Setting up as a client',
    steps: [
      { label: 'Let’s get started', href: '/client-onboarding.html#step-1' },
      { label: 'Contact details', href: '/client-onboarding.html#step-2' },
      { label: 'Support needs', href: '/client-onboarding.html#step-3' },
      { label: 'Worker preferences', href: '/client-onboarding.html#step-4' },
      { label: 'When you need support', href: '/client-onboarding.html#step-5' },
      { label: 'Where you need support', href: '/client-onboarding.html#step-6' },
      { label: 'Support budget', href: '/client-onboarding.html#step-7' },
    ],
  },
  {
    title: 'Day 0',
    note: 'Finding the right support',
    steps: [
      { label: 'Welcome', href: '/client-day0.html?welcome=1' },
      { label: 'Day 0 dashboard', href: '/client-day0.html' },
      { label: 'My Profile', href: '/client-profile.html' },
      { label: 'Bookings, empty', href: '/client-bookings-new.html' },
      { label: 'My Team, empty', href: '/client-team-new.html' },
      { label: 'Messages, empty', href: '/client-messages-new.html' },
      { label: 'Two ways to find support', href: '/client-explore.html?intro=1' },
      { label: 'Explore support', href: '/client-explore.html' },
      { label: 'Filters', href: '/client-explore.html?filters=1' },
      { label: 'Worker summary', href: '/client-explore.html?worker=jessica' },
      { label: 'Full worker profile', href: '/client-explore.html?worker=jessica&full=1' },
      { label: 'Request a connection', href: '/client-explore.html?connect=jessica' },
      { label: 'Post a request', href: '/client-explore.html?post=1' },
      { label: 'Request summary', href: '/client-explore.html?post=1&summary=1' },
    ],
  },
  {
    title: 'In life, before connection',
    note: 'Waiting for workers to respond',
    steps: [
      { label: 'Dashboard, request posted', href: '/client-dashboard.html' },
      { label: 'New responses to your request', href: '/client-dashboard.html?responses=1' },
    ],
  },
  {
    title: 'In life, after connection',
    note: 'Booking and managing support',
    steps: [
      { label: 'Dashboard, with bookings', href: '/client-dashboard.html?stage=connected' },
      { label: 'Bookings', href: '/client-bookings.html' },
      { label: 'My Hireup Budget', href: '/client-bookings.html?budget=1' },
      { label: 'My Team', href: '/client-team.html' },
      { label: 'Messages', href: '/client-messages.html' },
      { label: 'My profile', href: '/client-profile-life.html' },
    ],
  },
];

type Track = 'worker' | 'client';
const TRACKS: Record<Track, FlowGroup[]> = { worker: WORKER_FLOW, client: CLIENT_FLOW };
const pageTrack = (): Track => (location.pathname.startsWith('/client-') ? 'client' : 'worker');
const stepsOf = (t: Track) => TRACKS[t].flatMap((g) => g.steps);
const here = () => location.pathname.replace(/\/index\.html$/, '/') + location.search + location.hash;

/** Where the current page sits in the flow. Onboarding counts its hash, the rest their query. */
function currentIndex(track: Track = pageTrack()) {
  if (track !== pageTrack()) return -1;
  const ALL = stepsOf(track);
  const now = here();
  const exact = ALL.findIndex((s) => s.href === now);
  if (exact >= 0) return exact;
  // Fall back to the page without its extras (e.g. /onboarding.html with no hash).
  return ALL.findIndex((s) => s.href.split(/[?#]/)[0] === location.pathname);
}

function go(href: string) {
  const target = new URL(href, location.origin);
  const samePage = target.pathname === location.pathname && target.search === location.search;
  location.assign(href);
  // A hash-only change on the same page doesn't reload, so the page's hashchange listener moves the step.
  if (samePage && target.hash === location.hash) location.reload();
}

export function FlowMenu({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [track, setTrack] = useState<Track>(pageTrack);
  const [index, setIndex] = useState(() => currentIndex());
  const [closing, setClosing] = useState(false);
  const sheet = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  const close = useCallback(() => {
    setClosing(true);
    setTimeout(() => {
      setClosing(false);
      onOpenChange(false);
      opener.current?.focus?.();
    }, 200);
  }, [onOpenChange]);

  const step = useCallback(
    (d: number) => {
      const i = currentIndex();
      const ALL = stepsOf(pageTrack());
      const next = ALL[Math.max(0, Math.min(ALL.length - 1, (i < 0 ? -1 : i) + d))];
      if (next) go(next.href);
    },
    [],
  );

  // Keyboard: [ and ] step through the flow from anywhere except text fields.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, select, [contenteditable="true"]') || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === ']') step(1);
      if (e.key === '[') step(-1);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [step]);

  useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement as HTMLElement;
    setTrack(pageTrack());
    setIndex(currentIndex());
    sheet.current?.querySelector<HTMLElement>('[aria-current="step"]')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, close]);

  if (!open) return null;
  let n = 0;
  const ALL = stepsOf(track);
  const shown = track === pageTrack() ? index : -1;
  const prev = shown > 0 ? ALL[shown - 1] : undefined;
  const next = ALL[shown + 1];
  return createPortal(
    <div className="fl-wrap" data-closing={closing || undefined}>
      <div className="fl-scrim" onClick={close} />
      <div ref={sheet} className="fl-sheet" role="dialog" aria-modal="true" aria-labelledby="fl-title">
        <header className="fl-head">
          <div>
            <h2 id="fl-title" className="fl-title">
              Flow
            </h2>
            <p className="fl-meta">{shown >= 0 ? `Screen ${shown + 1} of ${ALL.length}` : `${ALL.length} screens`}</p>
          </div>
          <CloseButton aria-label="Close flow menu" onClick={close} />
        </header>
        <div className="fl-tabs" role="tablist" aria-label="Experience">
          {(['worker', 'client'] as Track[]).map((t) => (
            <button key={t} type="button" role="tab" className="fl-tab ds-focus-ring" aria-selected={track === t} onClick={() => setTrack(t)}>
              {t === 'worker' ? 'Worker' : 'Client'}
            </button>
          ))}
        </div>
        <nav className="fl-body" aria-label={`${track === 'worker' ? 'Worker' : 'Client'} demo flow`}>
          {TRACKS[track].map((g) => {
            const first = n;
            n += g.steps.length;
            const here = shown >= first && shown < n;
            return (
              <section key={g.title} className="fl-group" data-current={here || undefined}>
                <div className="fl-group-head">
                  <div>
                    <h3 className="fl-group-title">{g.title}</h3>
                    <p className="fl-group-note">{g.note}</p>
                  </div>
                  <Button
                    variant={here ? 'ghost' : 'secondary'}
                    size="sm"
                    aria-label={`Start ${g.title}`}
                    onClick={() => {
                      go(g.steps[0].href);
                      close();
                    }}
                  >
                    {here ? 'Restart' : 'Start'}
                  </Button>
                </div>
                <Accordion.Root className="fl-accordion" defaultValue={here ? [g.title] : []}>
                  <Accordion.Item value={g.title}>
                    <Accordion.Trigger className="fl-toggle">
                      {here ? `Screen ${shown - first + 1} of ${g.steps.length}` : `${g.steps.length} screens`}
                    </Accordion.Trigger>
                    <Accordion.Panel>
                      <ol className="fl-list">
                        {g.steps.map((st, k) => {
                          const i = first + k;
                          return (
                            <li key={st.href}>
                              <a
                                href={st.href}
                                className="fl-item ds-focus-ring"
                                aria-current={i === shown ? 'step' : undefined}
                                data-done={i < shown || undefined}
                                onClick={(e) => {
                                  e.preventDefault();
                                  go(st.href);
                                  close();
                                }}
                              >
                                <span className="fl-num">{i + 1}</span>
                                {st.label}
                              </a>
                            </li>
                          );
                        })}
                      </ol>
                    </Accordion.Panel>
                  </Accordion.Item>
                </Accordion.Root>
              </section>
            );
          })}
        </nav>
        <footer className="fl-foot">
          <Button variant="secondary" size="md" disabled={!prev} onClick={() => prev && go(prev.href)}>
            Previous
          </Button>
          <Button variant="primary" size="md" disabled={!next} onClick={() => (next ? go(next.href) : undefined)} className="fl-next">
            {next ? (
              <>
                <span className="fl-next-label">Next: {next.label}</span> <ArrowRightIcon />
              </>
            ) : (
              'End of flow'
            )}
          </Button>
          <p className="fl-keys">
            Tip: press <kbd>[</kbd> and <kbd>]</kbd> to step back and forward from any screen.
          </p>
        </footer>
      </div>
    </div>,
    document.body,
  );
}

/** A "Flow" button for screens without the nav rail (onboarding). */
export function FlowButton({ icon }: { icon: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="ghost" size="md" onClick={() => setOpen(true)} className="fl-button">
        {icon} Flow
      </Button>
      <FlowMenu open={open} onOpenChange={setOpen} />
    </>
  );
}
