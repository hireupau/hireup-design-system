/*
 * Prototype: Explore, in-life (Figma: In life Explore-filter thurs arvo).
 * Named clients and photos, a draggable map with named pins and the search
 * radius. View profile opens the full client profile; Respond / Express
 * interest opens the request-connection dialog.
 * URL: ?client=lily opens a profile, ?interest=lily the request (&sent=1 the confirmation).
 */
import { StrictMode, useCallback, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Pill, PillGroup, ActionLink, AppShell, Button, Tag, Checkbox, Field, Input, Radio, RadioGroup, Select, ToastProvider, useToast, Dialog } from '../index';
import { CLIENTS, ClientMap, ON_MAP, SUBURBS, rng, type Client, type LatLng, type MapPin } from './day0-explore';
import { ClientProfile, CloseButton, ExpressInterest, NAMED, byId, useModal, type Named } from './inlife-clients';
import { HelpButton, PanelProvider } from './panels';
import { I, Nav, PEOPLE, useUrl } from './shared';
import './pages.css';

const QUICK = ['Non-smoker', 'Dog friendly', 'Manual handling (lifting, hoist)', 'Out and about', 'Help around the house', 'Male', 'Female'];

/* ── Filters dialog: what a worker looking for work filters clients by ── */

const SUPPORT_REQUIRED: [string, number][] = [
  ['Help around the house', 39],
  ['In home care', 18],
  ['Personal care and hygiene', 14],
  ['Out and about', 14],
  ['Education, training, and employment', 39],
  ['Therapy support', 12],
  ['Transport', 17],
  ['Specialised support', 10],
];
const AGES = ['18', '25', '35', '45', '55', '65', '75'];


/* Named people across the whole map, each placed roughly in their suburb (not their address). */
const FIRST = ['Ava', 'Ben', 'Chloe', 'Dan', 'Ella', 'Finn', 'Grace', 'Hugo', 'Isla', 'Jack', 'Kate', 'Leo', 'Mia', 'Noah', 'Olivia', 'Priya', 'Ruby', 'Sam', 'Tara', 'Zac'];
const PINS: MapPin[] = (() => {
  const r = rng(11);
  const named = NAMED.map((c) => ({ id: c.id, lat: c.lat, lng: c.lng, label: c.name, strong: c.suggested }));
  const others: MapPin[] = [];
  SUBURBS.filter(([, lat, lng]) => ON_MAP(lat, lng)).forEach(([, lat, lng, n], i) => {
    for (let k = 0; k < (n > 6 ? 2 : 1); k++) {
      const name = `${FIRST[(i * 3 + k * 7) % FIRST.length]} ${'ABCDGHJKLMNPRSTW'[(i + k * 5) % 16]}.`;
      others.push({ id: `p${i}-${k}`, lat: lat + (r() - 0.5) * 0.012, lng: lng + (r() - 0.5) * 0.016, label: name });
    }
  });
  // Keep the named clients' own pins; drop extra pins that would sit on top of them.
  return [...named, ...others.filter((o) => named.every((c) => Math.abs(c.lat - o.lat) + Math.abs(c.lng - o.lng) > 0.006))];
})();
/** Any pin opens a full profile: the named client's own, or a stand-in with that pin's name. */
const pinProfile = (id: string): Named | null => {
  const own = byId(id);
  if (own) return own;
  const pin = PINS.find((p) => p.id === id);
  if (!pin) return null;
  const base = NAMED[PINS.indexOf(pin) % NAMED.length];
  return { ...base, id: pin.id, name: pin.label, first: pin.label.split(' ')[0], lat: pin.lat, lng: pin.lng };
};

function FiltersDialog({ selected, onChange, onClose }: { selected: string[]; onChange: (next: string[]) => void; onClose: () => void }) {
  const { close, root } = useModal(onClose);
  const [support, setSupport] = useState<string[]>(selected.filter((s) => SUPPORT_REQUIRED.some(([l]) => l === s)));
  const [looking, setLooking] = useState(false);
  const [keywords, setKeywords] = useState('');
  const [suburb, setSuburb] = useState('Marrickville, NSW');
  const [distance, setDistance] = useState('10');
  const [minAge, setMinAge] = useState('any');
  const [maxAge, setMaxAge] = useState('any');
  const [language, setLanguage] = useState('');
  const [gender, setGender] = useState(selected.includes('Female') ? 'Female' : selected.includes('Male') ? 'Male' : 'none');
  const [pets, setPets] = useState('none');
  const reset = () => {
    setSupport([]);
    setLooking(false);
    setKeywords('');
    setSuburb('Marrickville, NSW');
    setDistance('10');
    setMinAge('any');
    setMaxAge('any');
    setLanguage('');
    setGender('none');
    setPets('none');
  };
  const search = () => {
    const keep = selected.filter((s) => !SUPPORT_REQUIRED.some(([l]) => l === s) && s !== 'Male' && s !== 'Female');
    onChange([...keep, ...support, ...(gender === 'none' ? [] : [gender])]);
    close();
  };
  return (
    <Dialog.Root {...root}>
      <Dialog.Content size="lg" showClose={false} className="im-dialog fl-dialog" aria-labelledby="filters-title">
        <header className="fd-head">
          <h2 id="filters-title" className="fd-title">
            Filters
          </h2>
          <CloseButton onClick={close} label="Close filters" />
        </header>
        <form
          className="fd-body"
          id="filters-form"
          onSubmit={(e) => {
            e.preventDefault();
            search();
          }}
        >
          <Field.Root className="fd-group">
            <Field.Label className="fd-label">Keywords</Field.Label>
            <Input size="lg" placeholder="e.g. names, music, sports etc" value={keywords} onChange={(e) => setKeywords(e.target.value)} />
          </Field.Root>
          <fieldset className="fd-group">
            <legend className="fd-label">Availability</legend>
            <Checkbox checked={looking} onCheckedChange={setLooking}>
              Looking for support (29)
            </Checkbox>
          </fieldset>
          <Field.Root className="fd-group">
            <Field.Label className="fd-label">Suburb</Field.Label>
            <Input size="lg" value={suburb} onChange={(e) => setSuburb(e.target.value)} />
          </Field.Root>
          <div className="fd-group">
            <Select
              label="Distance from suburb"
              size="lg"
              value={distance}
              onValueChange={(v) => v && setDistance(v)}
              items={['5', '10', '20', '30', '50'].map((v) => ({ value: v, label: `${v}km` }))}
            />
          </div>
          <fieldset className="fd-group">
            <legend className="fd-label">Support required</legend>
            <div className="fd-checks">
              {SUPPORT_REQUIRED.map(([label, n]) => (
                <Checkbox key={label} checked={support.includes(label)} onCheckedChange={(on) => setSupport((s) => (on ? [...s, label] : s.filter((x) => x !== label)))}>
                  {label} ({n})
                </Checkbox>
              ))}
            </div>
          </fieldset>
          <fieldset className="fd-group">
            <legend className="fd-label">Age range</legend>
            <div className="fd-age-row">
              <Select aria-label="Minimum age" size="lg" value={minAge} onValueChange={(v) => v && setMinAge(v)} items={[{ value: 'any', label: 'No min' }, ...AGES.map((a) => ({ value: a, label: `${a} years` }))]} />
              <span aria-hidden>—</span>
              <Select aria-label="Maximum age" size="lg" value={maxAge} onValueChange={(v) => v && setMaxAge(v)} items={[{ value: 'any', label: 'No max' }, ...AGES.map((a) => ({ value: a, label: `${a} years` }))]} />
            </div>
          </fieldset>
          <Field.Root className="fd-group">
            <Field.Label className="fd-label">Language used</Field.Label>
            <Input size="lg" placeholder="e.g. Mandarin or Auslan" value={language} onChange={(e) => setLanguage(e.target.value)} />
          </Field.Root>
          <fieldset className="fd-group">
            <legend className="fd-label">Gender</legend>
            <RadioGroup value={gender} onValueChange={(v) => setGender(String(v))} aria-label="Gender">
              <Radio value="Female">Female (13)</Radio>
              <Radio value="Male">Male (12)</Radio>
              <Radio value="none">No preference</Radio>
            </RadioGroup>
          </fieldset>
          <fieldset className="fd-group">
            <legend className="fd-label">Pets</legend>
            <RadioGroup value={pets} onValueChange={(v) => setPets(String(v))} aria-label="Pets">
              <Radio value="has">Has pets (1)</Radio>
              <Radio value="no">Does not have pets (11)</Radio>
              <Radio value="none">No preference</Radio>
            </RadioGroup>
          </fieldset>
        </form>
        <footer className="fd-foot">
          <Button type="submit" form="filters-form" variant="primary" size="lg" className="fd-search">
            Search
          </Button>
          <Button type="button" variant="secondary" size="lg" onClick={reset}>
            Reset
          </Button>
        </footer>
      </Dialog.Content>
    </Dialog.Root>
  );
}

function SuggestedCard({ c, onView, onRespond }: { c: Named; onView: () => void; onRespond: () => void }) {
  return (
    <article className="ex-work">
      <header className="ex-work-head">
        <img src={`${PEOPLE}${c.photo}.png`} alt="" className="ex-work-photo ex-real" />
        <h3 className="ex-work-title">{c.title}</h3>
      </header>
      <span className="ex-earn">Earn up to {c.earn}</span>
      <p className="ex-meta">
        {c.suburb} • {c.when} • {c.hours} hrs/wk
      </p>
      <div className="ex-block">
        <h4>Support needs</h4>
        <p>{c.needs.join(', ')}</p>
      </div>
      <div className="ex-block">
        <h4>Tasks</h4>
        <p>{c.tasks.join(', ')}</p>
      </div>
      <div className="ex-links">
        <ActionLink arrow={false} onClick={onView}>
          View profile
        </ActionLink>
        <ActionLink onClick={onRespond}>Respond to request</ActionLink>
      </div>
    </article>
  );
}

function ClientCard({ c, onView, onExpress }: { c: Named; onView: () => void; onExpress: () => void }) {
  return (
    <article className="ex-client">
      <header className="ex-client-head">
        <img src={`${PEOPLE}${c.photo}.png`} alt="" className="ex-client-photo ex-real" />
        <h3 className="ex-client-name">{c.name}</h3>
      </header>
      <ul className="ex-facts">
        <li>
          <I.person size={14} /> {c.gender}
        </li>
        <li>
          <I.cake size={14} /> {c.age} years old
        </li>
        <li>
          <I.speech size={14} /> {c.language}
        </li>
        <li>
          <I.pin size={14} /> {c.suburb}
        </li>
        <li>
          <I.calendar size={14} /> {c.days}
        </li>
      </ul>
      <div className="ex-block">
        <h4>Support needs</h4>
        <p>{c.needs.join(' • ')}</p>
      </div>
      <div className="ex-block">
        <h4>Interests</h4>
        <ul className="ex-interests">
          {c.interests.map((x) => {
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
        <ActionLink arrow={false} onClick={onView}>
          View profile
        </ActionLink>
        <ActionLink onClick={onExpress}>Express interest</ActionLink>
      </div>
    </article>
  );
}

function SearchField({ label, value }: { label: string; value: string }) {
  return (
    <button type="button" className="ex-field ds-focus-ring">
      <span className="ex-field-label">{label}</span>
      <span className="ex-field-value">{value}</span>
    </button>
  );
}

function Explore() {
  const url = useUrl();
  const toast = useToast();
  const [on, setOn] = useState<string[]>(['Help around the house', 'Out and about']);
  // Every open dialog and sheet has its own URL, so it can be linked to and reloaded.
  const filtersOpen = url.has('filters');
  const setFiltersOpen = (open: boolean) => url.set({ filters: open ? '1' : null });
  const profile = url.get('client') ? pinProfile(url.get('client')!) : null;
  const setProfile = (c: Named | null) => url.set({ client: c?.id ?? null });
  const interest = url.get('interest') ? pinProfile(url.get('interest')!) : null;
  const setInterest = (c: Named | null) => url.set({ interest: c?.id ?? null, sent: null });
  const [allSuggested, setAllSuggested] = useState(false);
  const [moreCount, setMoreCount] = useState(6);
  const [inArea, setInArea] = useState(CLIENTS.length);
  const onView = useCallback((list: Client[], _: LatLng) => setInArea(list.length), []);

  const suggested = NAMED.filter((c) => c.suggested);
  const more = NAMED.filter((c) => !c.suggested);

  return (
    <AppShell layout="wide" nav={<Nav current="explore" />} fab={<HelpButton />}>
      <h1 className="pg-display">Explore</h1>

      <div className="ex-top">
        <form className="ex-search" role="search" onSubmit={(e) => (e.preventDefault(), document.getElementById('suggested-title')?.scrollIntoView({ behavior: 'smooth' }))}>
          <SearchField label="Support needs" value="Help around the house, Out and about" />
          <SearchField label="Days" value="Wed–Fri" />
          <SearchField label="Time" value="1pm–5pm" />
          <SearchField label="Location" value="Marrickville" />
          <button type="submit" className="ex-search-go ds-focus-ring" aria-label="Search">
            <I.search size={18} />
          </button>
        </form>
        <PillGroup aria-label="Filters">
          <button type="button" data-variant="filter" className="ds-pill ds-focus-ring ex-filter-all" onClick={() => setFiltersOpen(true)}>
            <I.sync size={14} /> Filters <Tag size="count" tone="neutral" className="ex-badge">{on.length}</Tag>
          </button>
          {QUICK.map((f) => (
            <Pill variant="filter" key={f} pressed={on.includes(f)} onPressedChange={() => setOn((x) => (x.includes(f) ? x.filter((y) => y !== f) : [...x, f]))}>{f}</Pill>
          ))}
        </PillGroup>
        <p className="ex-hint">Filters have been pre-selected based on your profile and your marked availability.</p>
      </div>

      <section className="ex-section" aria-labelledby="suggested-title">
        <div className="ex-section-head">
          <h2 id="suggested-title" className="ex-section-title">
            Suggested work for you <span>(8)</span>
          </h2>
          <ActionLink onClick={() => setAllSuggested((x) => !x)}>{allSuggested ? 'Show fewer' : 'Show all suggested work'}</ActionLink>
        </div>
        <div className="ex-suggested">
          <div className="ex-suggested-list">
            <div className="ex-work-grid">
              {(allSuggested ? [...suggested, ...suggested.slice(0, 4).map((c) => ({ ...c, id: `${c.id}-2` }))] : suggested).map((c) => (
                <SuggestedCard key={c.id} c={c} onView={() => setProfile(byId(c.id.replace('-2', '')))} onRespond={() => setInterest(byId(c.id.replace('-2', '')))} />
              ))}
            </div>
          </div>
          <div className="ex-map-col">
            <ClientMap clients={CLIENTS} radius={20} pins={PINS} onPin={(id) => setProfile(pinProfile(id))} onView={onView} onOpen={() => undefined} className="ex-map" />
          </div>
        </div>
      </section>

      <section className="ex-section" aria-labelledby="more-title">
        <h2 id="more-title" className="ex-section-title">
          More clients in this area <span>({inArea})</span>
        </h2>
        <div className="ex-client-grid">
          {Array.from({ length: moreCount }, (_, i) => more[i % more.length]).map((c, i) => (
            <ClientCard key={`${c.id}-${i}`} c={c} onView={() => setProfile(c)} onExpress={() => setInterest(c)} />
          ))}
        </div>
        {moreCount < 36 && (
          <Button variant="primary" size="sm" className="ex-center" onClick={() => setMoreCount((n) => n + 6)}>
            Show more clients
          </Button>
        )}
      </section>

      {filtersOpen && <FiltersDialog selected={on} onChange={setOn} onClose={() => setFiltersOpen(false)} />}
      {profile && (
        <ClientProfile
          client={profile}
          onClose={() => setProfile(null)}
          onExpress={() => url.set({ client: null, interest: profile.id })}
        />
      )}
      {interest && (
        <ExpressInterest
          client={interest}
          sent={url.has('sent')}
          onClose={() => setInterest(null)}
          onSent={() => (url.set({ sent: '1' }), toast.add({ title: `Interest sent to ${interest.first}`, description: 'We’ll let you know when they reply.', type: 'success' }))}
        />
      )}
    </AppShell>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <PanelProvider>
        <Explore />
      </PanelProvider>
    </ToastProvider>
  </StrictMode>,
);
