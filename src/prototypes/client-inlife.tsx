/*
 * Client in-life: shared pieces (Figma: Client in-life pages).
 * - BudgetCard: the My Hireup Budget card, with its lavender band
 * - BudgetSheet: My Hireup Budget, full screen
 * - ResponsesSheet: New responses to your request, full screen
 * - ClientLifeNav: the nav once the client is booking support
 */
import { useState, type ReactNode } from 'react';
import { ActionLink, Tag, Sheet } from '../index';
import { CIMG, PickCard, WORKERS, type Worker } from './client-workers';
import { useModal } from './inlife-clients';
import { clientHref, I, Nav } from './shared';

export const ClientLifeNav = ({ current }: { current: string }) => <Nav current={current} phase="clientLife" />;

export const Phone = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
  </svg>
);
export const Clip = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M16 7l-7.5 7.5a2 2 0 0 0 2.8 2.8L19 9.6a4 4 0 0 0-5.6-5.6L5.7 11.7a6 6 0 0 0 8.5 8.5L20 14.4" />
  </svg>
);

/* ── Budget card ─────────────────────────────────────────────────────── */

export interface Budget {
  date: string;
  left: string;
  usedLine: string;
  used: number;
  booked: number;
  usedLabel: string;
  bookedLabel: string;
  freeLabel: string;
  status: string;
  band?: { title: ReactNode; text?: ReactNode; action?: ReactNode };
}

export const BUDGET_NEW: Budget = {
  date: '7 November',
  left: '$4,000.00',
  usedLine: 'You’ve used $0 of your $4,000 monthly budget',
  used: 0,
  booked: 0,
  usedLabel: '$0 used',
  bookedLabel: '$0 booked',
  freeLabel: '$4,000 free to book',
  status: 'Ready to book',
};

export const BUDGET_TRACKING: Budget = {
  date: '21 November',
  left: '$2,100.00',
  usedLine: 'You’ve used $1,500 of your $4,000 monthly budget',
  used: 37.5,
  booked: 10,
  usedLabel: '$1,500 used',
  bookedLabel: '$400 booked',
  freeLabel: '$2,100 free to book',
  status: 'On track',
};

export const HOURS_NOTE = 'Note: Hours are estimated at your weekday daytime rate of $73.58/hr, for shifts of 2 hours or more. Evenings, weekends and public holidays cost more.';

export function BudgetCard({ b, band, tint }: { b: Budget; band?: Budget['band']; tint?: boolean }) {
  return (
    <div className="ci-budget" data-tint={tint || undefined}>
      <div className="d0-card cd-budget">
        <p className="cd-budget-month">
          <span>November budget · {b.date}</span>
          <span>Resets 1 December</span>
        </p>
        <div>
          <p className="cd-budget-left">
            <strong>{b.left}</strong> left this month
          </p>
          <p className="cd-budget-used">{b.usedLine}</p>
        </div>
        <div className="cd-bar" role="img" aria-label={`${b.usedLabel}, ${b.bookedLabel}, ${b.freeLabel}`}>
          <span className="cd-bar-used" style={{ width: `${b.used}%` }} />
          <span className="cd-bar-booked" style={{ width: `${b.booked}%` }} />
        </div>
        <div className="cd-budget-foot">
          <ul className="cd-legend">
            <li>
              <span className="cd-dot" data-kind="used" />
              {b.usedLabel}
            </li>
            <li>
              <span className="cd-dot" data-kind="booked" />
              <span>
                {b.bookedLabel}
                <small>Upcoming shifts</small>
              </span>
            </li>
            <li>
              <span className="cd-dot" data-kind="free" />
              {b.freeLabel}
            </li>
          </ul>
          <Tag>
            <I.tick size={12} /> {b.status}
          </Tag>
        </div>
      </div>
      {band && (
        <div className="ci-band">
          <div>
            <p className="ci-band-title">{band.title}</p>
            {band.text && <p className="ci-band-text">{band.text}</p>}
          </div>
          {band.action}
        </div>
      )}
    </div>
  );
}

export const trackingBand = (action: ReactNode): Budget['band'] => ({
  title: 'Based on your previous activity, this will typically be 28 hours of support left',
  text: 'That’s roughly 10 hours a week until 30 November.',
  action,
});

/* ── Full-screen sheet ───────────────────────────────────────────────── */

function PageSheet({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  const { root } = useModal(onClose);
  return (
    <Sheet.Root {...root}>
      <Sheet.Content className="ci-sheet" aria-label={label}>
        <div className="ci-sheet-body">{children}</div>
      </Sheet.Content>
    </Sheet.Root>
  );
}

/* ── My Hireup Budget (full screen) ──────────────────────────────────── */

const SPEND = [
  { label: 'Personal care', amount: '$620', hours: 'Approx 9 hours', share: 41 },
  { label: 'Community access', amount: '$480', hours: 'Approx 7 hours', share: 32 },
  { label: 'Household tasks', amount: '$400', hours: 'Approx 6 hours', share: 27 },
];

export function BudgetSheet({ onClose }: { onClose: () => void }) {
  const [plan, setPlan] = useState(true);
  return (
    <PageSheet label="My Hireup Budget" onClose={onClose}>
      <h1 className="pg-display">My Hireup Budget</h1>
      <section className="pg-section">
        <div className="ex-section-head">
          <h2 className="pg-section-title">Summary</h2>
          <ActionLink>Update budget details</ActionLink>
        </div>
        <BudgetCard b={BUDGET_TRACKING} tint band={trackingBand(<ActionLink render={<a href={clientHref('explore')} />} nativeButton={false}>Explore support</ActionLink>)} />
        <p className="ci-note">{HOURS_NOTE}</p>
      </section>
      <section className="pg-section">
        <h2 className="pg-section-title">Where your Hireup spend went</h2>
        <div className="ci-budget">
          <div className="d0-card ci-spend">
            <div className="ci-spend-cols" style={{ gridTemplateColumns: SPEND.map((s) => `${s.share}fr`).join(' ') }}>
              {SPEND.map((s, i) => (
                <div key={s.label} className="ci-spend-col">
                  <p className="ci-spend-label">{s.label}</p>
                  <span className="ci-spend-bar" data-step={i} />
                  <p className="ci-spend-amount">{s.amount}</p>
                  <p className="pg-label">{s.hours}</p>
                  <p className="pg-label">{s.share}% of total spend</p>
                </div>
              ))}
            </div>
            <div className="ci-spend-total">
              <p className="ci-spend-label">Total used this month</p>
              <div>
                <p className="ci-spend-amount">$1,500</p>
                <p className="pg-label">Approx 21 hours</p>
              </div>
            </div>
          </div>
          <div className="ci-band" data-plain>
            <div>
              <p className="ci-band-title">Not used yet with Hireup</p>
              <ul className="ci-unused">
                <li>
                  <I.car size={18} /> Transport
                </li>
                <li>
                  <I.speech size={18} /> Social activities
                </li>
                <li>
                  <I.meal size={18} /> Skill-building
                </li>
              </ul>
            </div>
            <ActionLink render={<a href={clientHref('explore')} />} nativeButton={false}>
              Try next month
            </ActionLink>
          </div>
        </div>
      </section>
      {plan && (
        <aside className="cd-control ci-plan">
          <div>
            <p className="cd-control-title">Want more accurate numbers?</p>
            <p>These figures are based on the budget you set. Share your NDIS plan and we can match your spending to your actual funding, so you’re less likely to overspend.</p>
          </div>
          <div className="ci-plan-actions">
            <ActionLink arrow={false}>Share my plan</ActionLink>
            <ActionLink arrow={false} onClick={() => setPlan(false)}>
              Not now
            </ActionLink>
          </div>
        </aside>
      )}
    </PageSheet>
  );
}

/* ── New responses to your request (full screen) ─────────────────────── */

const MORE: Worker[] = [
  { ...WORKERS[0], id: 'anna', name: 'Anna K.', first: 'Anna', photo: `${CIMG}anna.png`, bookings: '24 Hireup bookings since Oct 2024', replies: 'Replies within a few hours', days: 'Wed-Fri', chips: ['Wheelchair support'], bio: 'Hey Lily, I’m available and would love to support you. From your profile it looks like we would be a good match.', fit: ['Similar personalities (patient, organised and reliable)', 'Both like being outside'], pronoun: 'she' },
  { ...WORKERS[0], id: 'john', name: 'John B.', first: 'John', photo: `${CIMG}john.png`, bookings: '12 Hireup bookings since May 2026', replies: 'Replies within a day', days: 'Thur-Fri', chips: ['Wheelchair support', 'Transport'], bio: 'Hey Lily, I’m available Thursday and Friday afternoons.', fit: ['Has experience with wheelchair transfers and behaviour plans', 'Both speak English and Italian'], pronoun: 'he' },
  { ...WORKERS[1], id: 'tom2', bookings: '300 Hireup bookings since Jul 2023', chips: ['Wheelchair support', 'Mealtime management'], bio: 'Hi there Lily, I’m Tommy. I’m easy going and always up for a laugh. I’m patient with transfers and love getting out of the house. I’m available to support you and look forward to hearing back from you.', fit: ['Similar personalities (patient, organised and reliable)', 'Both like animals'] },
  { ...WORKERS[0], id: 'natalie', name: 'Natalie J.', first: 'Natalie', photo: `${CIMG}natalie.png`, bookings: '100 Hireup bookings since Jan 2024', replies: 'Replies within a few hours', days: 'Fri', chips: ['Wheelchair support', 'Mealtime management'], bio: 'Hi, I’m Natalie. I’ve been a support worker for 3 years and I have experience with wheelchair support and transfers. I also have a cat!', fit: ['Similar personalities (patient, organised and reliable)', 'Both have cats'], pronoun: 'she' },
];

const PICKS: Worker[] = [
  { ...WORKERS[0], chips: ['Wheelchair support', 'Great with pets'], bio: 'Hey Lily, I’m Jess! I’ve been a support worker for 5 years. In the past I’ve supported people in wheelchairs, people needing personal care and have seizures. I have a cat, Biscuit and like spending time in my garden. Looking forward to hearing back from you.', fit: ['Has experience with wheelchair support, personal care, seizures, behaviour and mealtime management', 'Similar taste in music - both love Queen and Fleetwood Mac', 'Similar personalities (patient, organised and reliable)', 'Can help you with your NDIS support goals', 'Both like animals'] },
  { ...WORKERS[3], chips: ['Wheelchair support', 'Transport'], bio: 'Hey Lily, I’m Liam. Before disability support I was a PE teacher, so I’d love to help you keep active and strong. I’ve got a van, so I’m happy to drive us to the shops, the park or give you a hand around the house.', fit: ['He’s trained in seizure first aid and wheelchair transfers', 'Similar taste in music - both love Michael Jackson', 'Similar personalities (easy-going, organised and kind)', 'Can help you with your NDIS support goals', 'Both like being outside'] },
  { ...WORKERS[4], chips: ['Wheelchair support', 'Transport'], bio: 'Hey Lily! Wheelchair support is something I’ve done for years, and my van’s fully accessible, so groceries and park trips are no trouble at all.', fit: ['Has experience with wheelchair support and mealtime management', 'Both speak English and Italian', 'Similar personalities (easy-going and reliable)'] },
];

export function ResponsesSheet({ onClose, onView, onAccept, accepted }: { onClose: () => void; onView: (w: Worker) => void; onAccept: (w: Worker) => void; accepted: string[] }) {
  const [open, setOpen] = useState(false);
  return (
    <PageSheet label="New responses to your request" onClose={onClose}>
      <h1 className="pg-display">New responses to your request</h1>
      <div className="d0-card ci-request">
        <button type="button" className="ci-request-head ds-focus-ring" aria-expanded={open} onClick={() => setOpen((x) => !x)}>
          <span>
            <span className="cw-name">Weekly support on Monday, Wednesday and Thursday</span>
            <span className="cw-meta">Created on 4 November 2026</span>
          </span>
          <I.more size={18} />
        </button>
        <div className="ex-block">
          <h4>Support days</h4>
          <p>Monday 9am-5pm, Wednesday 9am-5pm & Thursday 9am-5pm</p>
        </div>
        {open && (
          <>
            <div className="ex-block">
              <h4>Tasks</h4>
              <p>In home care, Cooking and grocery shop</p>
            </div>
            <div className="ex-block">
              <h4>Preferences</h4>
              <p>Non-smoker & comfortable with pets.</p>
            </div>
          </>
        )}
      </div>
      <section className="ex-section">
        <div className="ce-picks-head">
          <Tag>Recommended by Hireup</Tag>
          <h2 className="ex-section-title">Our top picks for you</h2>
          <p className="pg-label">Every worker here can help with your support needs. We’ve sorted them by who best fits your values, interests and routine.</p>
        </div>
        <div className="ce-picks">
          {PICKS.filter((w) => !accepted.includes(w.id)).map((w) => (
            <PickCard key={w.id} w={w} actionLabel="Accept" onView={() => onView(w)} onConnect={() => onAccept(w)} />
          ))}
        </div>
      </section>
      <section className="ex-section">
        <div>
          <h2 className="ex-section-title">4 more responses</h2>
          <p className="pg-label">These are the people who have responded to your request but have less in common.</p>
        </div>
        <div className="ci-more">
          {MORE.filter((w) => !accepted.includes(w.id)).map((w) => (
            <PickCard key={w.id} w={w} compact actionLabel="Accept" onView={() => onView(w)} onConnect={() => onAccept(w)} />
          ))}
        </div>
      </section>
    </PageSheet>
  );
}
