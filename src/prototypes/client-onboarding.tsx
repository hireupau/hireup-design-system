/*
 * Prototype: client onboarding (Figma: Client flow, first seven frames).
 * Same shell and styles as the worker onboarding; client content.
 * Steps are addressable as #step-1 … #step-7.
 */
import { StrictMode, useEffect, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, Checkbox, Pill, PillGroup, Field, Input, Radio, RadioGroup, Select, Textarea } from '../index';
import { FlowButton } from './flow-menu';
import { HireupLogo, I } from './shared';
import './pages.css';

const IMG = '/prototypes/client/';
const GROUPS = ['About you', 'Your support needs', 'Your worker preferences', 'When and where you need support', 'Support budget'];

interface Step {
  key: string;
  group: number;
  title?: string;
  intro?: string;
  skip?: boolean;
}
const STEPS: Step[] = [
  { key: 'intro', group: 0 },
  { key: 'contact', group: 0, title: 'Your contact details' },
  { key: 'needs', group: 1, title: 'What types of support do you need?', intro: 'You can update this anytime.' },
  { key: 'prefs', group: 2, title: 'What are your support worker preferences?', intro: 'We will only ever show you support workers who fit these preferences, you can update or change them anytime.', skip: true },
  { key: 'when', group: 3, title: 'When do you typically need the support?', intro: 'You can update this at any time.', skip: true },
  { key: 'where', group: 3, title: 'Where do you need the support?', intro: 'Type in your home suburb' },
  { key: 'budget', group: 4 },
];

/* ── Pieces ──────────────────────────────────────────────────────────── */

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

function Shell({ children, bar }: { children: ReactNode; bar?: ReactNode }) {
  return (
    <div className="ob co">
      <header className="ob-top">
        <a href="/client-onboarding.html#step-1" className="ob-logo" aria-label="Hireup">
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

function Chips({ options, initial, label }: { options: string[]; initial: string[]; label: string }) {
  const [on, setOn] = useState(initial);
  return (
    <PillGroup aria-label={label}>
      {options.map((o) => (
        <Pill key={o} pressed={on.includes(o)} onPressedChange={() => setOn((x) => (x.includes(o) ? x.filter((y) => y !== o) : [...x, o]))}>{o}</Pill>
      ))}
    </PillGroup>
  );
}

/** A row of choice cards: one answer, the chosen card turns navy. */
function Choice({ label, options, initial }: { label: string; options: string[]; initial: string }) {
  return (
    <div className="co-choice">
      <p className="co-label" id={`co-${label}`}>
        {label}
      </p>
      <RadioGroup className="ob-options co-row" defaultValue={initial} aria-labelledby={`co-${label}`}>
        {options.map((o) => (
          <Radio key={o} value={o}>
            {o}
          </Radio>
        ))}
      </RadioGroup>
    </div>
  );
}

/** Same availability table as the worker onboarding. */
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const SLOTS = ['Morning', 'Afternoon', 'Evening'];
const HOURS: Record<string, string> = { Morning: '6am – 12pm', Afternoon: '12pm – 5pm', Evening: '5pm – 10pm' };

function Availability() {
  const [on, setOn] = useState<string[]>(['Tuesday', 'Wednesday', 'Thursday'].flatMap((d) => [`${d} Morning`, `${d} Afternoon`]));
  const set = (k: string, v: boolean) => setOn((x) => (v ? [...x.filter((y) => y !== k), k] : x.filter((y) => y !== k)));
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
          {DAYS.map((d) => (
            <tr key={d} data-on={SLOTS.some((s) => on.includes(`${d} ${s}`)) || undefined}>
              <th scope="row">{d}</th>
              {SLOTS.map((s) => (
                <td key={s}>
                  <Checkbox aria-label={`${d} ${s.toLowerCase()}`} checked={on.includes(`${d} ${s}`)} onCheckedChange={(v) => set(`${d} ${s}`, v)} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="ob-note">This is when you usually need support, not a booking.</p>
    </div>
  );
}

/* ── Steps ───────────────────────────────────────────────────────────── */

function Intro({ onStart }: { onStart: () => void }) {
  return (
    <div className="co-intro">
      <section className="co-intro-text">
        <span className="co-time">
          <I.clock size={16} /> Takes around 7 minutes.
        </span>
        <h1 className="ob-title" tabIndex={-1}>
          Let’s get started with setting up your profile
        </h1>
        <p className="co-lead">By knowing about you and your support needs so we can connect you with the right person.</p>
        <h2 className="co-h2">Enter details manually.</h2>
        <p className="co-label">What we will cover</p>
        <ul className="co-ticks">
          {['Your support needs', 'Any preferences and deal breakers', 'When you would need support', 'Any support budget you’re working towards'].map((t) => (
            <li key={t}>
              <I.tick size={18} /> {t}
            </li>
          ))}
        </ul>
        <Button variant="primary" size="lg" className="co-start" onClick={onStart}>
          Get started
        </Button>
        <p className="co-or">
          <span>OR</span>
        </p>
        <h2 className="co-h2">Enter your NDIS plan.</h2>
        <form
          className="co-plan"
          onSubmit={(e) => {
            e.preventDefault();
            onStart();
          }}
        >
          <label htmlFor="co-plan">Enter your NDIS Plan and we will pre-populate your answers</label>
          <div className="co-plan-row">
            <Input id="co-plan" size="lg" placeholder="XXX XXX XXX" inputMode="numeric" />
            <Button type="submit" variant="primary" size="lg">
              Continue
            </Button>
          </div>
          <p className="ob-note">
            We can pre-populate based on your NDIS plan details.
            <br />
            We’ll give you control over the parts you share like your bio, support requirements and specific support budgets.
          </p>
        </form>
      </section>
      <img src={`${IMG}intro.png`} alt="" className="co-intro-photo" />
    </div>
  );
}

function Budget() {
  return (
    <div className="co-intro co-budget">
      <section className="co-intro-text">
        <h1 className="ob-title" tabIndex={-1}>
          Share your budget so we can help you stay on track <span className="co-optional">(optional)</span>
        </h1>
        <p className="co-lead">By sharing how much you want to spend at Hireup we can help you budget, track spending and stay on top of your plan.</p>
        <ul className="co-ticks co-ticks-sm">
          {['See how much of your budget you’ve used', 'Get suggestions on making the most of your plan', 'Know early if you’re overspending or underspending'].map((t) => (
            <li key={t}>
              <I.tick size={16} /> {t}
            </li>
          ))}
        </ul>
        <h2 className="co-h3">How to track your budget</h2>
        <Field.Root className="co-field">
          <Field.Label size="lg">Link your NDIS plan</Field.Label>
          <Field.Description>Enter the number.</Field.Description>
          <Input size="lg" placeholder="XXX XXX XXX" inputMode="numeric" />
        </Field.Root>
        <p className="co-or-plain">OR</p>
        <Field.Root className="co-field">
          <Field.Label size="lg">Roughly how much of your quarterly NDIS budget do you think you’ll use with Hireup?</Field.Label>
          <Field.Description>You can update this in the platform later.</Field.Description>
          <div className="co-money">
            <Input size="lg" defaultValue="$4,000" />
            <span>Per month</span>
          </div>
        </Field.Root>
      </section>
      <img src={`${IMG}budget.png`} alt="Example: a monthly budget showing $2,520 left of $4,000" className="co-intro-photo" />
    </div>
  );
}

function StepBody({ step }: { step: Step }) {
  switch (step.key) {
    case 'contact':
      return (
        <div className="ob-form">
          <Field.Root>
            <Field.Label size="lg">Full name</Field.Label>
            <Input size="lg" defaultValue="Lily" />
          </Field.Root>
          <Field.Root>
            <Field.Label size="lg">Mobile number</Field.Label>
            <Input size="lg" defaultValue="0412 345 678" />
          </Field.Root>
          <Field.Root>
            <Field.Label size="lg">Email address</Field.Label>
            <Input size="lg" defaultValue="Lily@gmail.com" />
          </Field.Root>
        </div>
      );
    case 'needs':
      return (
        <div className="ob-stack">
          <Chips label="Types of support" options={['Help around the house', 'In home care', 'Out and about', 'Therapy support', 'Transport', 'Personal care']} initial={['Help around the house', 'Out and about']} />
          <header className="ob-intro co-second">
            <h2 className="ob-title">Do you need any specialised support?</h2>
            <p className="ob-sub">
              Choose all relevant needs.
              <br />
              You can add more to your profile later.
            </p>
          </header>
          <Chips
            label="Specialised support"
            options={['Anaphylaxis', 'Allergies', 'Epilepsy or seizures', 'PEG feeding', 'Catheter care', 'Wheelchair', 'Manual handling (lifting, hoisting, transfers)', 'Mealtime management', 'Medication management', 'Bowel care', 'Diabetes management', 'Behaviour management', 'Asthma', 'Mental health', 'Other']}
            initial={['Wheelchair', 'Manual handling (lifting, hoisting, transfers)', 'Mealtime management']}
          />
        </div>
      );
    case 'prefs':
      return (
        <div className="ob-stack">
          <Choice label="Gender" options={['Male', 'Female', 'Other', 'No preference']} initial="No preference" />
          <Choice label="Smoking" options={['Yes', 'No', 'No preference']} initial="No" />
          <Choice label="Pets" options={['Yes', 'No', 'No preference']} initial="No preference" />
          <label className="im-field co-extra">
            <span>Add any extra detail (optional)</span>
            <Textarea rows={3} placeholder="Add extra information here..." />
          </label>
        </div>
      );
    case 'when':
      return (
        <div className="ob-stack co-when">
          <Availability />
          <Choice label="Recurring" options={['Weekly', 'One-off']} initial="Weekly" />
          <Field.Root className="co-field co-narrow">
            <Field.Label size="lg">How many hours do you need per week?</Field.Label>
            <Field.Description>Minimum shift length of 1.5 hours.</Field.Description>
            <Input size="lg" defaultValue="10" inputMode="numeric" />
          </Field.Root>
        </div>
      );
    case 'where':
      return (
        <div className="ob-where">
          <div className="ob-where-row">
            <Field.Root className="ob-suburb">
              <Field.Label size="lg">Home suburb</Field.Label>
              <Input size="lg" defaultValue="Marrickville NSW 2204" />
            </Field.Root>
            <Select label="Workers within" size="lg" defaultValue="10" items={['5', '10', '15', '20', '30'].map((v) => ({ label: `${v} km`, value: v }))} />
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

function ClientOnboarding() {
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
  }, [i]);
  const go = (d: number) => {
    if (i + d >= STEPS.length) return location.assign('/client-day0.html?welcome=1');
    setI((x) => Math.max(0, x + d));
  };

  if (step.key === 'intro')
    return (
      <Shell>
        <div key={step.key} className="ob-question co-fade">
          <Intro onStart={() => go(1)} />
        </div>
      </Shell>
    );

  const bar = (
    <>
      <div className="ob-next-up" />
      <div className="ob-bar-actions">
        {(step.skip || step.key === 'budget') && (
          <Button variant="ghost" size="xl" onClick={() => go(1)}>
            Skip
          </Button>
        )}
        <Button variant="secondary" size="xl" onClick={() => go(-1)}>
          Back
        </Button>
        <Button variant="primary" size="xl" onClick={() => go(1)}>
          Next
        </Button>
      </div>
    </>
  );

  if (step.key === 'budget')
    return (
      <Shell bar={bar}>
        <div key={step.key} className="ob-question co-fade">
          <Budget />
        </div>
      </Shell>
    );

  return (
    <Shell bar={bar}>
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

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ClientOnboarding />
  </StrictMode>,
);
