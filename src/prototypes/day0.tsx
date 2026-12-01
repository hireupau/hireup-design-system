/*
 * Prototype: Day 0 dashboard (Figma: Worker Flow → Day 0 Dashboard, App tour 01–05,
 * Slide up modal - profile). Shows value before the worker is approved:
 * clients near them, their checklist, pay and training. ?tour=1 starts the
 * five-step app tour. Client cards open a locked preview of the client profile.
 */
import { StrictMode, useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { ActionLink, AppShell, ArrowRightIcon, Button, SidePanel, Tag, ToastProvider } from '../index';
import { Explore, type Client } from './day0-explore';
import { ClientPreview } from './day0-preview';
import { HelpButton, PanelHost, PanelProvider } from './panels';
import { BrandMark, Day0Nav, I } from './shared';
import './pages.css';

const IMG = '/prototypes/day0/';
const toProfile = { render: <a href="/profile-new.html" />, nativeButton: false } as const;

/* ── Get started panel ───────────────────────────────────────────────── */

const STEPS = [
  { title: 'Australian Work Rights Confirmation (Proof of Identity)', time: 'Takes 3 mins', body: <>Passport, birth or citizenship certificate. On a visa? <a href="#">See requirements.</a></>, action: 'Upload' },
  { title: 'First Aid and CPR certificate', time: 'Takes 3 mins', body: 'Must be current. Photo or PDF is fine.', action: 'Upload' },
  { title: 'NDIS Orientation Module Certificate', time: 'Takes 5 mins', body: 'Complete the free online module from the NDIS Commission, then upload your certificate.', action: 'Upload' },
  { title: 'NDIS Worker Screening Check', time: 'Takes 5 mins to apply', body: 'Apply through your state’s screening service. It can take a few weeks, so start early.', action: 'Apply' },
];

function GetStarted() {
  return (
    <SidePanel.Root label="Get started" className="d0-panel" data-tour="checklist">
      <SidePanel.Section>
        <div className="d0-gs-head">
          <h2 className="d0-gs-title">Get started</h2>
          <p className="pg-label">Tell us about yourself and the support you can offer, so we can recommend the right clients for you.</p>
        </div>
      </SidePanel.Section>
      <SidePanel.Section>
        <h3 className="d0-steps-label">Next steps</h3>
        <ol className="d0-steps">
          {STEPS.map((s) => (
            <li key={s.title}>
              <div className="d0-step-meta">
                <Tag tone="neutral">Required</Tag>
                <span className="d0-time">
                  <I.clock size={14} /> {s.time}
                </span>
              </div>
              <h4 className="d0-step-title">
                <I.circle size={14} className="d0-step-dot" /> {s.title}
              </h4>
              <p className="d0-step-body">{s.body}</p>
              <ActionLink>{s.action}</ActionLink>
            </li>
          ))}
          <li>
            <div className="d0-step-meta">
              <span className="d0-time">
                <I.clock size={14} /> Takes 12 mins
              </span>
            </div>
            <h4 className="d0-step-title">
              <I.circle size={14} className="d0-step-dot" /> Complete profile
            </h4>
            <p className="d0-step-body">Add a profile photo, personal details, short bio, availability, skills, values and interests. The more detail you share, the more likely clients are to reach out and connect.</p>
            <ActionLink {...toProfile}>Complete profile</ActionLink>
          </li>
        </ol>
      </SidePanel.Section>
    </SidePanel.Root>
  );
}

/* ── Promo cards ─────────────────────────────────────────────────────── */

function Promo({ img, title, children }: { img: string; title: string; children: ReactNode }) {
  return (
    <section className="d0-card d0-promo">
      <img src={`${IMG}${img}`} alt="" className="d0-promo-img" />
      <div className="d0-promo-body">
        <h2 className="d0-promo-title">{title}</h2>
        {children}
      </div>
    </section>
  );
}

function Levels() {
  const levels = [
    ['Level 1', '$49.94'],
    ['Level 2', '$51.31'],
    ['Level 3', '$53.63'],
  ];
  return (
    <ol className="d0-levels" aria-label="Pay levels">
      {levels.map(([l, v]) => (
        <li key={l} aria-current={l === 'Level 2' || undefined}>
          <span>{l}</span>
          <strong>{v}</strong>
        </li>
      ))}
    </ol>
  );
}

/* ── App tour ────────────────────────────────────────────────────────── */

interface TourStep {
  target?: 'explore' | 'checklist' | 'career' | 'clients';
  place?: 'right' | 'left' | 'top';
  title: string;
  body: string[];
}

const TOUR: TourStep[] = [
  { title: 'Welcome to Hireup', body: ['We’ve set up your dashboard based on what you told us.', 'Here you can explore clients near you, finish your checklist to start working, and see how your pay grows over time.'] },
  { target: 'explore', place: 'right', title: 'See who needs support near you', body: ['These are clients in your area looking for support. Finish your to-do list to see their full profiles and start connecting.'] },
  { target: 'checklist', place: 'left', title: 'Your checklist & profile', body: ['These checks and documents are required before you can connect with clients. Some, like the NDIS Worker Screening Check, can take a few weeks, so it’s worth starting now.', 'Your profile is how clients get to know you. The more you share, the better your chances of finding the right connection.'] },
  { target: 'career', place: 'top', title: 'Grow your career', body: ['Your hourly rate can increase as you gain hours, experience and qualifications. Here’s where you are and what’s next.'] },
  { target: 'clients', place: 'top', title: 'Already supporting someone?', body: ['Bring your existing clients to Hireup. We handle invoicing and registration, so you can focus on support.'] },
];

function Tour({ onClose }: { onClose: () => void }) {
  const [i, setI] = useState(0);
  const step = TOUR[i];
  const [rect, setRect] = useState<DOMRect | null>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const target = step.target ? document.querySelector<HTMLElement>(`[data-tour="${step.target}"]`) : null;

  const measure = useCallback(() => setRect(target ? target.getBoundingClientRect() : null), [target]);
  useLayoutEffect(() => {
    // Jump straight to the next area (no smooth scroll), so the highlight never chases the page.
    if (target) {
      // Steps with the tip above the area: leave room for the tip at the top of the
      // screen. Anything taller than the screen stays reachable by scrolling down.
      const top = target.getBoundingClientRect().top + window.scrollY;
      const room = step.place === 'top' ? 300 : Math.max(24, (window.innerHeight - target.offsetHeight) / 2);
      window.scrollTo({ top: Math.max(0, top - room), behavior: 'instant' });
    }
    measure();
    window.addEventListener('scroll', measure, true);
    window.addEventListener('resize', measure);
    return () => {
      window.removeEventListener('scroll', measure, true);
      window.removeEventListener('resize', measure);
    };
  }, [i, target, measure, step]);
  useEffect(() => {
    dialog.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [i, onClose]);

  const last = i === TOUR.length - 1;
  const next = () => (last ? onClose() : setI(i + 1));
  const pad = 8;
  const style: React.CSSProperties = {};
  if (rect && step.place) {
    const w = step.place === 'top' ? 440 : 400;
    if (step.place === 'right') Object.assign(style, { left: Math.min(rect.right + 24, innerWidth - w - 16), top: Math.max(16, rect.top + 40) });
    if (step.place === 'left') Object.assign(style, { left: Math.max(16, rect.left - w - 24), top: Math.max(16, rect.top + 40) });
    if (step.place === 'top') {
      // Sit above the area while there's room; once scrolled down, move beside it so nothing is covered.
      const above = rect.top - 24 > 260;
      Object.assign(style, above ? { left: rect.left, top: rect.top - 24, transform: 'translateY(-100%)' } : { left: Math.min(rect.right + 24, innerWidth - w - 16), top: Math.max(16, rect.top + 40) });
    }
    style.width = w;
  }
  return (
    <div className="d0-tour" data-first={i === 0 || undefined}>
      {rect ? <div className="d0-spot" style={{ left: rect.left - pad, top: rect.top - pad, width: rect.width + pad * 2, height: rect.height + pad * 2 }}>
          <span key={i} className="d0-spot-ring" />
        </div> : <div className="d0-scrim" />}
      <div key={i} ref={dialog} className="d0-tour-dialog" role="dialog" aria-modal="true" aria-labelledby="tour-title" tabIndex={-1} style={style}>
        <div className="d0-tour-top">
          {i === 0 ? <BrandMark size={32} /> : <span />}
          <span className="d0-tour-count">
            {i + 1} of {TOUR.length}
          </span>
        </div>
        <h2 id="tour-title" className="d0-tour-title">
          {step.title}
        </h2>
        {step.body.map((p) => (
          <p key={p} className="d0-tour-body">
            {p}
          </p>
        ))}
        <div className="d0-tour-actions">
          {i === 0 || last ? (
            <Button variant="primary" size="sm" onClick={next}>
              Get started
            </Button>
          ) : (
            <button type="button" className="d0-tour-next ds-focus-ring" aria-label="Next tip" onClick={next}>
              <ArrowRightIcon />
            </button>
          )}
        </div>
        {i > 0 && (
          <Button variant="ghost" size="sm" className="d0-tour-skip" onClick={onClose}>
            Skip tour
          </Button>
        )}
      </div>
    </div>
  );
}

/* ── Page ────────────────────────────────────────────────────────────── */

function Day0() {
  const [tour, setTour] = useState(() => new URLSearchParams(location.search).has('tour'));
  const [preview, setPreview] = useState<Client | null | 'default'>(() => (new URLSearchParams(location.search).has('preview') ? 'default' : null));
  const endTour = useCallback(() => {
    setTour(false);
    history.replaceState(null, '', '/day0.html');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);
  return (
    <AppShell nav={<Day0Nav current="home" />} panel={<PanelHost fallback={<GetStarted />} />} fab={<HelpButton />}>
      <h1 className="pg-display d0-greeting">Welcome to Hireup, Jessica.</h1>

      <Explore onOpen={(c) => setPreview(c)} />

      <div className="d0-stack">
        <div className="d0-stack" data-tour="career">
        <Promo img="career.png" title="Your career at Hireup">
          <p>Your hourly rate grows as you gain hours, experience and qualifications.</p>
          <p>
            Based on what you've told us, we think you’re at <strong>Level 2: $51.31/hr.</strong>
          </p>
          <p>Upload your qualifications to confirm your level, and build your skills with free training in Hireup Academy.</p>
          <Levels />
          <ActionLink>Learn more</ActionLink>
        </Promo>
        <Promo img="academy.png" title="Build your skills with Hireup Academy">
          <p>Complete free online training at your own pace. You’ll be paid for your required modules once your first booking is approved.</p>
          <ActionLink>Start upskilling</ActionLink>
        </Promo>
        </div>
        <div className="d0-stack" data-tour="clients">
        <Promo img="supporting-clients.png" title="Keep supporting your clients through Hireup">
          <p>Move your existing support arrangements to Hireup and your clients get continuity of care under our NDIS registration.</p>
          <ul className="ob-ticks">
            {['We never contact your client', 'No more invoicing', 'No need for your own NDIS registration'].map((t) => (
              <li key={t}>
                <I.tick size={16} /> {t}
              </li>
            ))}
          </ul>
          <ActionLink>Invite your clients</ActionLink>
        </Promo>
        </div>
      </div>

      {tour && <Tour onClose={endTour} />}
      {preview && <ClientPreview
          client={preview === 'default' ? null : preview}
          onClose={() => {
            setPreview(null);
            if (location.search) history.replaceState(null, '', '/day0.html');
          }}
        />}
    </AppShell>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <PanelProvider>
        <Day0 />
      </PanelProvider>
    </ToastProvider>
  </StrictMode>,
);
