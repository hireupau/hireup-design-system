/*
 * Prototype: Explore before approval (Day 0). Same layout as the in-life
 * Explore (Figma: Worker Flow → Explore, 48:1964) with the Day 0 rules:
 * initials only, blurred photos, and responding unlocks once approved.
 * Uses the dashboard's Sydney map and clients; the cards follow the map.
 */
import { StrictMode, useCallback, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Pill, PillGroup, ActionLink, AppShell, Button, Tag, ToastProvider, EmptyState } from '../index';
import { CLIENTS, ClientMap, HOME_LL, RATE, km, money, rng, type Client, type LatLng, type Support } from './day0-explore';
import { ClientPreview } from './day0-preview';
import { HelpButton, PanelProvider } from './panels';
import { Day0Nav, I, PEOPLE } from './shared';
import './pages.css';

/* ── Extra demo detail per client (deterministic) ────────────────────── */

const TITLES = ['General weekly support for', 'Morning routine support with', 'Social community outing with', 'Gym sessions, lunch and errands with', 'Afternoon outings with', 'Help around the house for'];
const NEEDS = ['Epilepsy or seizures', 'Behaviour management', 'Mealtime management', 'Manual handling', 'Diabetes management', 'Medication management', 'Allergies', 'Mental health'];
const TASKS = ['Help around the house', 'Transport', 'Out and about', 'Personal care', 'In home care', 'Cooking', 'Shopping'];
const INTERESTS: { label: string; icon: keyof typeof I }[] = [
  { label: 'Cooking', icon: 'meal' },
  { label: 'Pop music', icon: 'speech' },
  { label: 'Board games', icon: 'brain' },
  { label: 'Gardening', icon: 'flower' },
  { label: 'Cats', icon: 'cat' },
  { label: 'Reading', icon: 'book' },
  { label: 'Painting', icon: 'heart' },
  { label: 'Basketball', icon: 'community' },
  { label: 'Baking', icon: 'cake' },
];
const DAYSETS = ['Mon, Wed & Thu', 'Tue & Thu', 'Wed–Fri', 'Mon–Wed', 'Thu', 'Sat & Sun'];
const TIMES = ['9am–5pm', '7am–8am', '1pm–5pm', '11am–3pm', '10am–2pm'];

function details(c: Client) {
  const r = rng(c.id * 7919 + 13);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  const some = <T,>(a: T[], n: number) => [...a].sort(() => r() - 0.5).slice(0, n);
  return {
    title: `${pick(TITLES)} ${c.initials}`,
    gender: r() < 0.55 ? 'Female' : 'Male',
    age: `${20 + Math.floor(r() * 50)} years old`,
    language: r() < 0.85 ? 'English' : pick(['Auslan', 'Mandarin', 'Arabic', 'Greek']),
    when: `${pick(DAYSETS)} ${pick(TIMES)}`,
    days: pick(DAYSETS),
    needs: some(NEEDS, 2 + Math.floor(r() * 2)),
    tasks: some(TASKS, 2),
    interests: some(INTERESTS, 3),
  };
}

/* ── Filters ─────────────────────────────────────────────────────────── */

interface Filter {
  id: string;
  label: string;
  support?: Support;
  gender?: 'Male' | 'Female';
}
const FILTERS: Filter[] = [
  { id: 'smoke', label: 'Non-smoker' },
  { id: 'dog', label: 'Dog friendly' },
  { id: 'manual', label: 'Manual handling (lifting, hoist)' },
  { id: 'out', label: 'Out and about', support: 'community' },
  { id: 'house', label: 'Help around the house', support: 'house' },
  { id: 'male', label: 'Male', gender: 'Male' },
  { id: 'female', label: 'Female', gender: 'Female' },
];

/* ── Cards ───────────────────────────────────────────────────────────── */

function Locked({ photo, className }: { photo: string; className: string }) {
  return (
    <span className={`ex-photo ${className}`}>
      <img src={`${PEOPLE}${photo}.png`} alt="" />
      <span className="ex-lock">
        <I.lockCheck size={16} />
      </span>
    </span>
  );
}

function SuggestedCard({ c, onOpen }: { c: Client; onOpen: () => void }) {
  const d = details(c);
  return (
    <article className="ex-work">
      <header className="ex-work-head">
        <Locked photo={c.photo} className="ex-work-photo" />
        <h3 className="ex-work-title">{d.title}</h3>
      </header>
      <span className="ex-earn">Earn up to {money(c.hours * RATE)}/wk</span>
      <p className="ex-meta">
        {c.suburb} • {d.when} • {c.hours} hrs/wk
      </p>
      <div className="ex-block">
        <h4>Support needs</h4>
        <p>{d.needs.join(', ')}</p>
      </div>
      <div className="ex-block">
        <h4>Tasks</h4>
        <p>{d.tasks.join(', ')}</p>
      </div>
      <div className="ex-links">
        <ActionLink arrow={false} onClick={onOpen}>
          Preview profile
        </ActionLink>
        <Button variant="ghost" size="sm" onClick={onOpen}>
          <I.lock size={14} /> Respond once approved
        </Button>
      </div>
    </article>
  );
}

function ClientProfileCard({ c, onOpen }: { c: Client; onOpen: () => void }) {
  const d = details(c);
  return (
    <article className="ex-client">
      <header className="ex-client-head">
        <Locked photo={c.photo} className="ex-client-photo" />
        <h3 className="ex-client-name">{c.initials}</h3>
      </header>
      <ul className="ex-facts">
        <li>
          <I.person size={14} /> {d.gender}
        </li>
        <li>
          <I.cake size={14} /> {d.age}
        </li>
        <li>
          <I.speech size={14} /> {d.language}
        </li>
        <li>
          <I.pin size={14} /> {c.suburb}
        </li>
        <li>
          <I.calendar size={14} /> {d.days}
        </li>
      </ul>
      <div className="ex-block">
        <h4>Support needs</h4>
        <p>{[...d.tasks, ...d.needs.slice(0, 1)].join(' • ')}</p>
      </div>
      <div className="ex-block">
        <h4>Interests</h4>
        <ul className="ex-interests">
          {d.interests.map((x) => {
            const Icon = I[x.icon];
            return (
              <li key={x.label}>
                <Icon size={14} /> {x.label}
              </li>
            );
          })}
        </ul>
      </div>
      <div className="ex-links ex-links-row">
        <ActionLink arrow={false} onClick={onOpen}>
          Preview profile
        </ActionLink>
        <Button variant="ghost" size="sm" onClick={onOpen}>
          <I.lock size={14} /> Express interest
        </Button>
      </div>
    </article>
  );
}

/* ── Page ────────────────────────────────────────────────────────────── */

function Field({ label, value }: { label: string; value: string }) {
  return (
    <button type="button" className="ex-field ds-focus-ring">
      <span className="ex-field-label">{label}</span>
      <span className="ex-field-value">{value}</span>
    </button>
  );
}

function ExploreDay0() {
  const [on, setOn] = useState<string[]>(['out', 'house']);
  const [preview, setPreview] = useState<Client | null>(null);
  const [allSuggested, setAllSuggested] = useState(false);
  const [moreCount, setMoreCount] = useState(6);
  const [view, setView] = useState<{ list: Client[]; center: LatLng | null }>({ list: [], center: null });
  const onView = useCallback((list: Client[], center: LatLng) => setView({ list, center }), []);

  const clients = useMemo(() => {
    const supports = FILTERS.filter((f) => f.support && on.includes(f.id)).map((f) => f.support!);
    const genders = FILTERS.filter((f) => f.gender && on.includes(f.id)).map((f) => f.gender!);
    return CLIENTS.filter((c) => km(HOME_LL, c) <= 10 && (!supports.length || c.support.some((s) => supports.includes(s))) && (!genders.length || genders.includes(details(c).gender as 'Male' | 'Female')));
  }, [on]);

  const sorted = useMemo(() => {
    const c = view.center;
    return c ? [...view.list].sort((a, b) => km(c, a) - km(c, b)) : view.list;
  }, [view]);
  const suggested = sorted.slice(0, allSuggested ? 8 : 4);
  const suggestedTotal = Math.min(8, sorted.length);
  const more = sorted.slice(suggestedTotal);

  const toggle = (id: string) => setOn((x) => (x.includes(id) ? x.filter((y) => y !== id) : [...x, id]));

  return (
    <AppShell layout="wide" nav={<Day0Nav current="explore" />} fab={<HelpButton />}>
      <h1 className="pg-display">Explore</h1>

      <div className="ex-top">
        <form className="ex-search" role="search" onSubmit={(e) => (e.preventDefault(), document.getElementById('suggested-title')?.scrollIntoView({ behavior: 'smooth' }))}>
          <Field label="Support needs" value="Help around the house, Out and about" />
          <Field label="Days" value="Mon–Fri" />
          <Field label="Time" value="Morning & afternoon" />
          <Field label="Location" value="Marrickville" />
          <button type="submit" className="ex-search-go ds-focus-ring" aria-label="Search">
            <I.search size={18} />
          </button>
        </form>
        <PillGroup aria-label="Filters">
          <button type="button" data-variant="filter" className="ds-pill ds-focus-ring ex-filter-all">
            <I.sync size={14} /> Filters <Tag size="count" tone="neutral" className="ex-badge">{on.length}</Tag>
          </button>
          {FILTERS.map((f) => (
            <Pill variant="filter" key={f.id} pressed={on.includes(f.id)} onPressedChange={() => toggle(f.id)}>{f.label}</Pill>
          ))}
        </PillGroup>
        <p className="ex-hint">Filters have been pre-selected based on your profile and your marked availability.</p>
      </div>

      <section className="ex-section" aria-labelledby="suggested-title">
        <h2 id="suggested-title" className="ex-section-title">
          Suggested work for you <span>({suggestedTotal})</span>
        </h2>
        <div className="ex-suggested">
          <div className="ex-suggested-list">
            <div className="ex-work-grid">
              {suggested.map((c) => (
                <SuggestedCard key={c.id} c={c} onOpen={() => setPreview(c)} />
              ))}
              {!suggested.length && <EmptyState description="No suggested work in this part of the map. Drag the map or zoom out." />}
            </div>
            {suggestedTotal > 4 && (
              <Button variant="primary" size="sm" className="ex-center" onClick={() => setAllSuggested((x) => !x)}>
                {allSuggested ? 'Show less' : 'Show all suggested work'}
              </Button>
            )}
          </div>
          <div className="ex-map-col">
            <ClientMap clients={clients} radius={10} onView={onView} onOpen={setPreview} className="ex-map" />
          </div>
        </div>
      </section>

      <section className="ex-section" aria-labelledby="more-title">
        <h2 id="more-title" className="ex-section-title">
          More clients near you <span>({more.length})</span>
        </h2>
        <div className="ex-client-grid">
          {more.slice(0, moreCount).map((c) => (
            <ClientProfileCard key={c.id} c={c} onOpen={() => setPreview(c)} />
          ))}
        </div>
        {more.length > moreCount && (
          <Button variant="primary" size="sm" className="ex-center" onClick={() => setMoreCount((n) => n + 6)}>
            Show more clients
          </Button>
        )}
      </section>

      {preview && <ClientPreview client={preview} onClose={() => setPreview(null)} />}
    </AppShell>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <PanelProvider>
        <ExploreDay0 />
      </PanelProvider>
    </ToastProvider>
  </StrictMode>,
);
