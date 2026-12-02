/*
 * Prototype: Worker onboarding (Figma: Worker Flow, frames 01–09).
 * One page, one question at a time, with a progress card on the right and a
 * sticky bar at the bottom. The last step sets up the profile and hands over
 * to the Day 0 dashboard with the app tour.
 */
import { StrictMode, useEffect, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, Checkbox, Pill, PillGroup, Field, Input, Radio, RadioGroup, Select } from '../index';
import { HireupLogo, I } from './shared';
import { FlowButton } from './flow-menu';
import './pages.css';

const GROUPS = ['About you', 'Support you can provide', 'Where you would like to work'];

interface Step {
  key: string;
  group: number;
  title?: string;
  intro?: string;
  next?: string;
}

const STEPS: Step[] = [
  { key: 'details', group: 0, title: 'Let’s start with some basic details', next: 'Your support-work experience' },
  { key: 'experience', group: 0, title: 'How much experience do you have as a disability support worker?', intro: 'Choose the option that best describes your experience.', next: 'Invite clients' },
  { key: 'clients', group: 0, title: 'Do you have any clients you would like to invite to Hireup?', intro: 'This could be anyone you support privately, as an ABN worker or through another provider.', next: 'What support can you offer' },
  { key: 'support', group: 1, title: 'What support can you offer?', intro: 'Select all the types of support you can provide.', next: 'Your specialised skills' },
  { key: 'skills', group: 1, title: 'What specialised support do you have experience providing?', intro: 'Choose any areas where you have training or experience. You can add more skills to your profile later.', next: 'Your certifications and qualifications' },
  { key: 'credentials', group: 1, title: 'Which credentials do you hold?', intro: 'Select all the current checks, certifications and qualifications you have.', next: 'Your general availability' },
  { key: 'availability', group: 2, title: 'When are you generally available to work?', intro: 'Select the days and times that usually work for you. You can update your availability later.', next: 'Where you can offer support' },
  { key: 'where', group: 2, title: 'Where would you like to work?', intro: 'Tell us your suburb and how far you’re happy to travel to provide support.' },
  { key: 'setup', group: 2 },
];

/* ── Small pieces ────────────────────────────────────────────────────── */

function NeedHelp() {
  return (
    <button type="button" className="ob-help ds-focus-ring">
      <I.help size={22} />
      <span>
        <strong>Need help?</strong>
        <small>Replies in 1 min</small>
      </span>
    </button>
  );
}

/** A multi-select pill. Pressed pills turn navy. */
function ChoiceChips({ options, initial }: { options: string[]; initial: string[] }) {
  const [on, setOn] = useState(initial);
  return (
    <PillGroup>
      {options.map((o) => (
        <Pill key={o} pressed={on.includes(o)} onPressedChange={() => setOn((x) => (x.includes(o) ? x.filter((y) => y !== o) : [...x, o]))}>{o}</Pill>
      ))}
    </PillGroup>
  );
}

function Options({ options, initial, label }: { options: string[]; initial?: string; label: string }) {
  return (
    <RadioGroup className="ob-options" defaultValue={initial} aria-label={label}>
      {options.map((o) => (
        <Radio key={o} value={o} className="ob-radio">
          {o}
        </Radio>
      ))}
    </RadioGroup>
  );
}

function Progress({ group }: { group: number }) {
  return (
    <ol className="ob-progress" aria-label="Your progress">
      {GROUPS.map((g, i) => (
        <li key={g} data-state={i < group ? 'done' : i === group ? 'current' : 'todo'} aria-current={i === group ? 'step' : undefined}>
          <span className="ob-progress-num">{String(i + 1).padStart(2, '0')}</span>
          {g}
        </li>
      ))}
    </ol>
  );
}

/* ── Step bodies ─────────────────────────────────────────────────────── */

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const SLOTS = ['Morning', 'Afternoon', 'Evening'];

function Availability() {
  const [on, setOn] = useState<string[]>(DAYS.slice(0, 5).flatMap((d) => [`${d} Morning`, `${d} Afternoon`]));
  const set = (k: string, v: boolean) => setOn((x) => (v ? [...x.filter((y) => y !== k), k] : x.filter((y) => y !== k)));
  const HOURS: Record<string, string> = { Morning: '6am – 12pm', Afternoon: '12pm – 5pm', Evening: '5pm – 10pm' };
  return (
    <div className="ob-avail">
      <table className="ob-avail-grid">
        <thead>
          <tr>
            <th scope="col">Day</th>
            {SLOTS.map((s) => (
              <th key={s} scope="col">
                {s}
                <span>{HOURS[s]}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {DAYS.map((d) => {
            const any = SLOTS.some((s) => on.includes(`${d} ${s}`));
            return (
              <tr key={d} data-on={any || undefined}>
                <th scope="row">{d}</th>
                {SLOTS.map((s) => (
                  <td key={s}>
                    <Checkbox aria-label={`${d} ${s.toLowerCase()}`} checked={on.includes(`${d} ${s}`)} onCheckedChange={(v) => set(`${d} ${s}`, v)} />
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="ob-note">This is your general weekly availability, not a booking commitment.</p>
    </div>
  );
}

function ClientsInfo() {
  return (
    <div className="ob-stack">
      <div className="ob-card">
        <img src="/prototypes/day0/onboarding-clients.png" alt="" className="ob-card-photo" />
        <div className="ob-card-text">
          <h2 className="ob-card-title">Why bring your clients to Hireup?</h2>
          <p>If you have existing client relationships, you can easily transition your support arrangement to Hireup, ensuring your clients continuity of care under our NDIS registration.</p>
          <ul className="ob-ticks">
            {['We never contact your client', 'No more invoicing.', 'Operate under our NDIS Accreditation'].map((t) => (
              <li key={t}>
                <I.tick size={16} /> {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <aside className="ob-notice">
        <h2 className="ob-card-title">Mandatory NDIS Registration changes</h2>
        <p>From 1 July 2027, it's expected that ABN and independent support workers will need NDIS registration to keep providing daily living and high intensity personal care supports.</p>
        <p>If you choose to obtain your own NDIS registration, it can cost around $15k+.</p>
        <p>There will be ongoing compliance and administration to maintain your status.</p>
      </aside>
    </div>
  );
}

function StepBody({ step }: { step: Step }) {
  switch (step.key) {
    case 'details':
      return (
        <div className="ob-form">
          <Field.Root>
            <Field.Label size="lg">Full name</Field.Label>
            <Input size="lg" defaultValue="Jessica" autoComplete="name" />
          </Field.Root>
          <Field.Root>
            <Field.Label size="lg">Mobile number</Field.Label>
            <Input size="lg" type="tel" defaultValue="0412 345 678" autoComplete="tel" />
          </Field.Root>
          <Field.Root>
            <Field.Label size="lg">Email address</Field.Label>
            <Input size="lg" type="email" defaultValue="Jessica@gmail.com" autoComplete="email" />
          </Field.Root>
        </div>
      );
    case 'experience':
      return <Options label="Experience" options={['No experience yet', 'Less than 1 year', '1-2 years', '3-5 years', 'More than 5 years']} initial="3-5 years" />;
    case 'clients':
      return (
        <>
          <Options label="Clients to invite" options={['Yes', 'No']} />
          <ClientsInfo />
        </>
      );
    case 'support':
      return <ChoiceChips options={['Help around the house', 'In home care', 'Out and about', 'Therapy support', 'Transport', 'Personal care']} initial={['Help around the house', 'Out and about']} />;
    case 'skills':
      return (
        <ChoiceChips
          options={['Anaphylaxis', 'Allergies', 'Epilepsy or seizures', 'PEG feeding', 'Catheter care', 'Manual handling (lifting, hoisting, transfers)', 'Mealtime management', 'Medication management', 'Bowel care', 'Diabetes management', 'Behaviour management', 'Asthma', 'Mental health', 'Other']}
          initial={['Anaphylaxis', 'Mealtime management']}
        />
      );
    case 'credentials':
      return (
        <>
          <ChoiceChips
            options={['NDIS Orientation Module Certificate', 'NDIS Worker Screening Check', 'Working with Children Check', 'First aid', 'CPR', 'Driver’s licence', 'Certificate III in Individual Support', 'Certificate IV in Disability', 'Nursing qualification', 'Other relevant qualification', 'None of these']}
            initial={['NDIS Orientation Module Certificate', 'First aid', 'CPR']}
          />
          <p className="ob-note">No documents needed now. You can add evidence later. We’ll guide you through any checks required before your first shift.</p>
        </>
      );
    case 'availability':
      return <Availability />;
    case 'where':
      return (
        <div className="ob-where">
          <div className="ob-where-row">
            <Field.Root className="ob-suburb">
              <Field.Label size="lg">Suburb</Field.Label>
              <Input size="lg" defaultValue="Marrickville NSW 2204" />
            </Field.Root>
            <Select label="Travel distance" size="lg" defaultValue="15" items={['5', '10', '15', '20', '30'].map((v) => ({ label: `${v} km`, value: v }))} />
          </div>
          <Button variant="secondary" size="sm" className="ob-add">
            + Add another address
          </Button>
        </div>
      );
    default:
      return null;
  }
}

/* ── Page ────────────────────────────────────────────────────────────── */

const stepFromHash = () => {
  const n = Number(location.hash.replace('#step-', ''));
  return Number.isFinite(n) && n >= 1 && n <= STEPS.length ? n - 1 : 0;
};

function Onboarding() {
  const [i, setI] = useState(stepFromHash);
  const step = STEPS[i];
  useEffect(() => {
    const onHash = () => setI(stepFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  useEffect(() => {
    history.replaceState(null, '', `#step-${i + 1}`);
    window.scrollTo(0, 0);
    document.querySelector<HTMLElement>('.ob-title')?.focus({ preventScroll: true });
    if (step.key === 'setup') {
      const t = setTimeout(() => location.assign('/day0.html?tour=1'), 2400);
      return () => clearTimeout(t);
    }
  }, [i, step.key]);
  const go = (d: number) => setI((x) => Math.max(0, Math.min(STEPS.length - 1, x + d)));

  if (step.key === 'setup')
    return (
      <Shell>
        <div className="ob-setup" role="status">
          <span className="ob-spinner" aria-hidden />
          <h1 className="ob-setup-title">Setting up your profile</h1>
        </div>
      </Shell>
    );

  const last = step.key === 'where';
  return (
    <Shell
      bar={
        <>
          <div className="ob-next-up">
            {step.next && (
              <>
                <strong>Next up:</strong>
                <span>{step.next}</span>
              </>
            )}
          </div>
          <div className="ob-bar-actions">
            {!last && (
              <Button variant="ghost" size="xl" onClick={() => go(1)}>
                Skip
              </Button>
            )}
            <Button variant="secondary" size="xl" disabled={i === 0} onClick={() => go(-1)}>
              Back
            </Button>
            <Button variant="primary" size="xl" onClick={() => go(1)}>
              Next
            </Button>
          </div>
        </>
      }
    >
      <div className="ob-grid">
        <section key={step.key} className="ob-question" aria-labelledby="ob-title">
          <header className="ob-intro">
            <h1 id="ob-title" className="ob-title" tabIndex={-1}>
              {step.title}
            </h1>
            {step.intro && <p className="ob-sub">{step.intro}</p>}
          </header>
          <StepBody step={step} />
        </section>
        <Progress group={step.group} />
      </div>
    </Shell>
  );
}

function Shell({ children, bar }: { children: ReactNode; bar?: ReactNode }) {
  return (
    <div className="ob">
      <header className="ob-top">
        <a href="/onboarding.html#step-1" className="ob-logo" aria-label="Hireup">
          <HireupLogo />
        </a>
        <div className="ob-top-actions">
          <FlowButton icon={<I.flow size={18} />} />
          <NeedHelp />
        </div>
      </header>
      <main className="ob-canvas">{children}</main>
      {bar && <footer className="ob-bar">{bar}</footer>}
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Onboarding />
  </StrictMode>,
);

