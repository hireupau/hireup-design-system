/*
 * Prototype: client Explore support (Figma: Client flow → Explore support).
 * Same search bar, filter pills and cards as the worker Explore; the content
 * is support workers. View profile opens the worker summary in the side panel,
 * which opens the full profile. Connect opens Request a connection.
 * URL: ?intro=1 two-ways dialog · ?filters=1 · ?worker=jessica panel (&full=1 full profile)
 *      ?connect=jessica · ?post=1 (&summary=1)
 */
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Pill, PillGroup, RemovablePill, AppShell, Button, Radio, RadioGroup, Tag, ToastProvider, useToast, Dialog } from '../index';
import { connectToast, PickCard, PostRequest, RequestConnection, TwoWaysDialog, WORKERS, WorkerProfile, WorkerSummary, workerById } from './client-workers';
import { CloseButton, useModal } from './inlife-clients';
import { HelpButton, PanelProvider } from './panels';
import { ClientNav, clientHref, I, useUrl } from './shared';
import './pages.css';

const QUICK = ['Non-Smoker', 'Dog friendly', 'MS Experience', 'Certificate III or IV', 'Male', 'Female'];
/** Pre-selected from the client's profile; shown in the Filters dialog. */
const FROM_PROFILE = ['Help around the house', 'Out and about', 'Wheelchair support', 'Transport', 'Personal care and hygiene'];

/* ── Filters (what a client filters workers by) ──────────────────────── */

const SUPPORT = ['Help around the house', 'In home care', 'Out and about', 'Personal care and hygiene', 'Transport', 'Therapy support', 'Wheelchair support', 'Mealtime management'];
const QUALS = ['Certificate III in Individual Support', 'Certificate IV in Disability', 'Nursing', 'Allied health', 'Social work'];

function FiltersDialog({ selected, onChange, onClose }: { selected: string[]; onChange: (next: string[]) => void; onClose: () => void }) {
  const { close, root } = useModal(onClose);
  const [on, setOn] = useState(selected);
  const [quals, setQuals] = useState<string[]>([]);
  const [lo, setLo] = useState(25);
  const [hi, setHi] = useState(55);
  const [km, setKm] = useState(10);
  const toggle = (list: string[], set: (x: string[]) => void, v: string) => set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const pct = (v: number, min: number, max: number) => `${((v - min) / (max - min)) * 100}%`;
  const count = Math.max(12, 245 - (on.length + quals.length) * 18);
  return (
    <Dialog.Root {...root}>
      <Dialog.Content size="lg" showClose={false} className="im-dialog fl-dialog" aria-labelledby="filters-title">
        <header className="fd-head">
          <h2 id="filters-title" className="fd-title">
            Filters
          </h2>
          <CloseButton onClick={close} label="Close filters" />
        </header>
        <div className="fd-body">
          {on.length > 0 && (
            <section className="fd-group fd-selected">
              <h3>Selected</h3>
              <PillGroup>
                {on.map((s) => (
                  <RemovablePill key={s} onRemove={() => toggle(on, setOn, s)}>{s}</RemovablePill>
                ))}
              </PillGroup>
            </section>
          )}
          <section className="fd-group">
            <h3>Support offered</h3>
            <PillGroup>
              {SUPPORT.map((s) => (
                <Pill key={s} pressed={on.includes(s)} onPressedChange={() => toggle(on, setOn, s)}>{s}</Pill>
              ))}
            </PillGroup>
          </section>
          <section className="fd-group">
            <h3>Qualifications</h3>
            <PillGroup>
              {QUALS.map((s) => (
                <Pill key={s} pressed={quals.includes(s)} onPressedChange={() => toggle(quals, setQuals, s)}>{s}</Pill>
              ))}
            </PillGroup>
          </section>
          <section className="fd-group">
            <h3>Age range</h3>
            <div className="fd-range" style={{ ['--lo' as string]: pct(lo, 18, 75), ['--hi' as string]: pct(hi, 18, 75) }}>
              <input type="range" min={18} max={75} value={lo} aria-label="Minimum age" onChange={(e) => setLo(Math.min(Number(e.target.value), hi - 1))} />
              <input type="range" min={18} max={75} value={hi} aria-label="Maximum age" onChange={(e) => setHi(Math.max(Number(e.target.value), lo + 1))} />
            </div>
            <div className="fd-ages">
              <label>
                Minimum
                <input value={lo} readOnly />
              </label>
              <label>
                Maximum
                <input value={hi} readOnly />
              </label>
            </div>
          </section>
          <section className="fd-group">
            <h3>Location range</h3>
            <div className="fd-range" style={{ ['--lo' as string]: '0%', ['--hi' as string]: pct(km, 1, 50) }}>
              <input type="range" min={1} max={50} value={km} aria-label="Distance from Surry Hills" onChange={(e) => setKm(Number(e.target.value))} />
            </div>
            <p className="pg-label">Within {km}km of Surry Hills</p>
          </section>
          <section className="fd-group">
            <h3>Language</h3>
            <input className="fd-input" placeholder="e.g. Italian or Auslan" />
          </section>
          <fieldset className="fd-group">
            <legend className="fd-label">Gender</legend>
            <RadioGroup defaultValue={selected.includes('Female') ? 'Female' : 'none'} aria-label="Gender">
              <Radio value="Female">Female</Radio>
              <Radio value="Male">Male</Radio>
              <Radio value="none">No preference</Radio>
            </RadioGroup>
          </fieldset>
          <fieldset className="fd-group">
            <legend className="fd-label">Pets</legend>
            <RadioGroup defaultValue="ok" aria-label="Pets">
              <Radio value="ok">Comfortable with pets</Radio>
              <Radio value="none">No preference</Radio>
            </RadioGroup>
          </fieldset>
        </div>
        <footer className="fd-foot">
          <Button variant="ghost" onClick={() => (setOn([]), setQuals([]))}>
            Clear all
          </Button>
          <Button
            variant="primary"
            size="lg"
            onClick={() => {
              onChange(on);
              close();
            }}
          >
            Show {count} workers
          </Button>
        </footer>
      </Dialog.Content>
    </Dialog.Root>
  );
}

/* ── Page ────────────────────────────────────────────────────────────── */

function SearchField({ label, value }: { label: string; value: string }) {
  return (
    <button type="button" className="ex-field ds-focus-ring">
      <span className="ex-field-label">{label}</span>
      <span className="ex-field-value">{value}</span>
    </button>
  );
}

function ClientExplore() {
  const toast = useToast();
  const url = useUrl();
  const intro = url.has('intro');
  const [on, setOn] = useState<string[]>(FROM_PROFILE);
  const [quick, setQuick] = useState<string[]>([]);
  const filters = url.has('filters');
  const summary = workerById(url.get('worker'));
  const full = url.has('full') ? workerById(url.get('worker')) : null;
  const connect = workerById(url.get('connect'));
  const post = url.has('post');
  const [more, setMore] = useState(false);
  const picks = ['jessica', 'liam', 'sasha'].map((id) => workerById(id)!);
  const rest = WORKERS.filter((w) => !picks.includes(w));

  return (
    <AppShell
      className="ce-shell"
      nav={<ClientNav current="explore" />}
      panel={summary && <WorkerSummary w={summary} onClose={() => url.set({ worker: null, full: null })} onFull={() => url.set({ full: '1' })} onConnect={() => url.set({ connect: summary.id })} />}
      fab={<HelpButton />}
    >
      <h1 className="pg-display">Explore support</h1>

      <div className="ex-top">
        <form className="ex-search" role="search" onSubmit={(e) => e.preventDefault()}>
          <SearchField label="Support needs" value="Help around the house, Out and about" />
          <SearchField label="Days" value="Wed–Fri" />
          <SearchField label="Time" value="1pm–5pm" />
          <SearchField label="Location" value="Surry Hills" />
          <button type="submit" className="ex-search-go ds-focus-ring" aria-label="Search">
            <I.search size={18} />
          </button>
        </form>
        <PillGroup aria-label="Filters">
          <button type="button" data-variant="filter" className="ds-pill ds-focus-ring ex-filter-all" onClick={() => url.set({ filters: '1' })}>
            <I.sync size={14} /> Filters <Tag size="count" tone="neutral" className="ex-badge">{on.length}</Tag>
          </button>
          {QUICK.map((f) => (
            <Pill variant="filter" key={f} pressed={quick.includes(f)} onPressedChange={() => setQuick((x) => (x.includes(f) ? x.filter((y) => y !== f) : [...x, f]))}>{f}</Pill>
          ))}
        </PillGroup>
        <p className="ex-hint">Filters have been pre-selected based on your profile.</p>
      </div>

      <section className="ce-banner" aria-labelledby="reach-title">
        <div>
          <h2 id="reach-title" className="ce-banner-title">
            Reach more people
          </h2>
          <p>
            Share a request with suitable workers, including some who aren’t on this list.
            <br />
            You’ll hear from the ones who are free.
          </p>
        </div>
        <Button variant="inverse" size="sm" onClick={() => url.set({ post: '1' })}>
          Post a request
        </Button>
      </section>

      <section className="ex-section" aria-labelledby="picks-title">
        <div className="ce-picks-head">
          <Tag>Recommended by Hireup</Tag>
          <h2 id="picks-title" className="ex-section-title">
            Our top picks for you
          </h2>
          <p className="pg-label">Picked for you based on your support needs, your routine and what matters most to you.</p>
        </div>
        <div className="ce-picks">
          {[...picks, ...(more ? rest : [])].map((w) => (
            <PickCard key={w.id} w={w} showBio={false} onView={() => url.set({ worker: w.id })} onConnect={() => url.set({ connect: w.id })} />
          ))}
        </div>
        {!more && (
          <Button variant="primary" size="sm" className="ex-center" onClick={() => setMore(true)}>
            View 25+ more
          </Button>
        )}
      </section>

      {intro && <TwoWaysDialog onClose={() => url.set({ intro: null })} />}
      {filters && <FiltersDialog selected={on} onChange={setOn} onClose={() => url.set({ filters: null })} />}
      {full && (
        <WorkerProfile
          w={full}
          onClose={() => url.set({ full: null })}
          onConnect={() => url.set({ connect: full.id, full: null })}
        />
      )}
      {connect && (
        <RequestConnection
          w={connect}
          onClose={() => url.set({ connect: null })}
          onSent={() => toast.add(connectToast(connect, clientHref('messages')))}
        />
      )}
      {post && (
        <PostRequest
          initialSummary={url.has('summary')}
          onClose={() => url.set({ post: null, summary: null })}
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
        <ClientExplore />
      </PanelProvider>
    </ToastProvider>
  </StrictMode>,
);
