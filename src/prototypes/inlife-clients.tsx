/*
 * In-life client data and the client modals (Figma: Worker Flow, in-life row):
 * - ClientProfile: full client profile, full screen (In life Full client profile)
 * - ExpressInterest: request a connection, then the confirmation (In life - request connection / confirmed)
 * - MeetGreet: a client's Meet & Greet request (Meet and greet request)
 */
import { useCallback, useState, type ReactNode } from 'react';
import { Button, Checkbox, CloseButton as LibCloseButton, IconList, StatBar, Textarea, StepList, Dialog, Sheet } from '../index';
import { I, PEOPLE } from './shared';

/* ── Data ────────────────────────────────────────────────────────────── */

export interface Named {
  id: string;
  name: string;
  first: string;
  photo: string;
  suburb: string;
  lat: number;
  lng: number;
  gender: 'Female' | 'Male';
  age: number;
  language: string;
  days: string;
  when: string;
  hours: number;
  earn: string;
  title: string;
  needs: string[];
  tasks: string[];
  interests: { label: string; icon: keyof typeof I }[];
  suggested?: boolean;
  managedBy: string;
}

export const M = (n: Partial<Named> & Pick<Named, 'id' | 'name' | 'photo' | 'suburb' | 'lat' | 'lng'>): Named => ({
  first: n.name.split(' ')[0],
  gender: 'Female',
  age: 25,
  language: 'English',
  days: 'Wed–Fri',
  when: 'Wed 11am–3pm',
  hours: 4,
  earn: '$205.24/wk',
  title: `Weekly support for ${n.name}`,
  needs: ['Personal care', 'Out and about'],
  tasks: ['Help around the house'],
  interests: [
    { label: 'Cooking', icon: 'meal' },
    { label: 'Reading', icon: 'book' },
  ],
  managedBy: 'Managed by a family member',
  ...n,
});

export const NAMED: Named[] = [
  M({ id: 'lily', name: 'Lily G.', photo: 'lily', suburb: 'Leichhardt', lat: -33.8836, lng: 151.1566, suggested: true, title: 'General weekly support for Lily G.', earn: '$1,231.44/wk', when: 'Mon, Wed & Thu 9am–5pm', hours: 24, needs: ['Epilepsy or seizures', 'behaviour management', 'mealtime management', 'manual handling'], tasks: ['Help around the house', 'transport', 'out and about'], interests: [{ label: 'Gardening', icon: 'flower' }, { label: 'Cats', icon: 'cat' }, { label: 'Painting', icon: 'heart' }] }),
  M({ id: 'greg', name: 'Greg R.', photo: 'greg', gender: 'Male', suburb: 'Newtown', lat: -33.8978, lng: 151.1793, suggested: true, title: 'Morning routine support with Greg R.', earn: '$102.62/wk', when: 'Tue & Thu 7am–8am', hours: 2, needs: ['Diabetes management', 'medication management'], tasks: ['Personal care', 'in home care'] }),
  M({ id: 'evan', name: 'Evan W.', photo: 'evan', gender: 'Male', suburb: 'Marrickville', lat: -33.9045, lng: 151.1505, suggested: true, title: 'Social community outing with Evan W.', earn: '$205.24/wk', when: 'Thu 1pm–5pm', hours: 4, needs: ['Manual handling', 'mealtime management'], tasks: ['Out and about', 'transport'] }),
  M({ id: 'jamie', name: 'Jamie M.', photo: 'jamie', suburb: 'Annandale', lat: -33.8812, lng: 151.1706, suggested: true, title: 'Gym sessions, lunch and errands with Jamie M.', earn: '$205.24/wk', when: 'Wed 11am–3pm', hours: 4, needs: ['Behaviour management', 'diabetes management'], tasks: ['Out and about', 'help around the house'] }),
  M({ id: 'saskia', name: 'Saskia K.', photo: 'saskia', suburb: 'Leichhardt', lat: -33.8905, lng: 151.149, needs: ['In home care', 'Personal care', 'Out and about', 'Allergies'], interests: [{ label: 'Cooking', icon: 'meal' }, { label: 'Pop music', icon: 'speech' }, { label: 'Board games', icon: 'brain' }] }),
  M({ id: 'john', name: 'John E.', photo: 'john', gender: 'Male', age: 42, suburb: 'Newtown', lat: -33.894, lng: 151.186, days: 'Tues & Thurs', needs: ['Wheelchair support', 'Manual handling', 'Transport', 'Help around the house', 'Out and about'], interests: [{ label: 'Crime TV shows', icon: 'book' }, { label: 'Reading', icon: 'book' }] }),
  M({ id: 'samantha', name: 'Samantha O.', photo: 'samantha', age: 35, language: 'Auslan', suburb: 'Leichhardt', lat: -33.8775, lng: 151.1505, days: 'Mon–Wed', needs: ['In home care', 'Personal care', 'Out and about', 'Other (Auslan communication)'], interests: [{ label: 'Baking', icon: 'cake' }, { label: 'Reading', icon: 'book' }] }),
  M({ id: 'christine', name: 'Christine R.', photo: 'christine', suburb: 'Stanmore', lat: -33.8945, lng: 151.1645, needs: ['Out and about', 'Transport', 'Personal care', 'Mental health'], interests: [{ label: 'Painting', icon: 'heart' }, { label: 'Jazz music', icon: 'speech' }, { label: 'Art', icon: 'heart' }] }),
  M({ id: 'thomas', name: 'Thomas L.', photo: 'thomas', gender: 'Male', suburb: 'Petersham', lat: -33.8946, lng: 151.1547, needs: ['Out and about', 'Behaviour management', 'In home care'], interests: [{ label: 'Basketball', icon: 'community' }, { label: 'Electronic music', icon: 'speech' }] }),
  M({ id: 'paula', name: 'Paula D.', photo: 'paula', suburb: 'Dulwich Hill', lat: -33.9048, lng: 151.1386, needs: ['Manual handling', 'Help around the house', 'Out and about', 'Epilepsy or seizures'], interests: [{ label: 'Dogs', icon: 'heart' }, { label: 'Rock music', icon: 'speech' }, { label: 'Puzzles', icon: 'brain' }] }),
];
export const byId = (id: string | null) => NAMED.find((n) => n.id === id) ?? null;

/* ── Shared modal shell ──────────────────────────────────────────────── */

/** Open on mount; `close()` plays the exit animation, then calls `onClose`. Spread `root` on a `Sheet.Root` or `Dialog.Root`. */
export function useModal(onClose: () => void) {
  const [open, setOpen] = useState(true);
  const close = useCallback(() => setOpen(false), []);
  const root = { open, onOpenChange: setOpen, onOpenChangeComplete: (o: boolean) => o || onClose() };
  return { close, root };
}

export function CloseButton({ onClick, label = 'Close' }: { onClick: () => void; label?: string }) {
  return <LibCloseButton className="im-close" aria-label={label} onClick={onClick} />;
}

/** A centred 600px dialog (request connection, Meet & Greet). */
function ModalDialog({ label, onClose, children }: { label: string; onClose: () => void; children: (close: () => void) => ReactNode }) {
  const { close, root } = useModal(onClose);
  return (
    <Dialog.Root {...root}>
      <Dialog.Content size="lg" showClose={false} className="im-dialog" aria-label={label}>
        <CloseButton onClick={close} />
        {children(close)}
      </Dialog.Content>
    </Dialog.Root>
  );
}

const Arch = ({ photo, size = 'md' }: { photo: string; size?: 'md' | 'lg' }) => <img src={`${PEOPLE}${photo}.png`} alt="" className="im-arch" data-size={size} />;

/* ── Express interest → confirmed ────────────────────────────────────── */

export function ExpressInterest({ client, sent: startSent = false, onClose, onSent }: { client: Named; sent?: boolean; onClose: () => void; onSent?: () => void }) {
  const [sent, setSent] = useState(startSent);
  const [ticks, setTicks] = useState([false, false]);
  return (
    <ModalDialog label={sent ? 'Interest sent' : `Express interest in connecting with ${client.first}`} onClose={onClose}>
      {() =>
        sent ? (
          <div className="im-body im-done">
            <Arch photo={client.photo} />
            <h2 className="im-title">Thanks for expressing interest</h2>
            <p className="im-text">You will hear a response within the next 24 - 72 hours.</p>
          </div>
        ) : (
          <form
            className="im-body"
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
              onSent?.();
            }}
          >
            <Arch photo={client.photo} />
            <h2 className="im-title">Express interest in connecting with {client.first}</h2>
            <fieldset className="im-box">
              <legend>Confirm</legend>
              <Checkbox checked={ticks[0]} onCheckedChange={(v) => setTicks(([, b]) => [v, b])}>
                I can commit to {client.hours} hours per week for {client.first}.
              </Checkbox>
              <Checkbox checked={ticks[1]} onCheckedChange={(v) => setTicks(([a]) => [a, v])}>
                I am available this Thursday to work.
              </Checkbox>
            </fieldset>
            <label className="im-field">
              <span>Tell us a bit about yourself and why would you like to connect.</span>
              <Textarea rows={4} placeholder="E.g. I have experience supporting clients with wheelchairs, I enjoy being outdoors and it looks like we would be a good fit..." />
            </label>
            <Button type="submit" variant="primary" size="lg" className="im-wide" disabled={!ticks[0] || !ticks[1]}>
              Express interest
            </Button>
          </form>
        )
      }
    </ModalDialog>
  );
}

/* ── Meet & Greet request ────────────────────────────────────────────── */

export function MeetGreet({ client, onClose, onAnswer }: { client: Named; onClose: () => void; onAnswer: (accepted: boolean) => void }) {
  return (
    <ModalDialog label={`${client.first} has requested a Meet & Greet`} onClose={onClose}>
      {(close) => (
        <div className="im-body">
          <Arch photo={client.photo} />
          <h2 className="im-title">{client.first} has requested a Meet &amp; Greet</h2>
          <p className="im-text">Everyday support, social outings · 1 hr/wk · Weekdays</p>
          <div className="im-box">
            <p className="im-lead">{client.first} would like a quick video call first, to make sure you’re a good fit for each other.</p>
            <h3 className="im-sub">How it works</h3>
            <StepList
              items={[
                { icon: <I.clock size={18} />, title: '15 minute', description: 'Meet & Greet' },
                { icon: <I.play size={16} />, title: 'Video call', description: 'Link sent once you both pick a time' },
                { icon: <I.tick size={18} />, title: 'Unpaid', description: 'You’re paid after your first shift together' },
              ]}
            />
          </div>
          <div className="im-buttons">
            <Button
              variant="primary"
              size="lg"
              onClick={() => {
                onAnswer(true);
                close();
              }}
            >
              Accept
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={() => {
                onAnswer(false);
                close();
              }}
            >
              Decline
            </Button>
          </div>
          <p className="im-note">{client.first} won’t be told why if you decline.</p>
        </div>
      )}
    </ModalDialog>
  );
}

/* ── Full client profile ─────────────────────────────────────────────── */

const LILY_ABOUT = [
  'Lily is in her mid-20s and lives in Leichhardt with her cat Tom. She’s got a great sense of humour and loves being outside. She paints, she’s obsessed with Queen, and on a quiet night in she’ll usually have a crime show or a sci-fi movie on.',
  'She uses a wheelchair and needs a hand with personal care, meals and things around the house. Lily has epilepsy, so it’s really important that whoever works with her knows what to do if she has a seizure.',
  'What she really wants is to get out more: shopping, the movies, seeing her friends. She’s also hoping to start TAFE this year.',
  'We’d love to find someone reliable and patient who just gets on with things, and who lets Lily make her own calls. If you like cats or know the words to Bohemian Rhapsody, you’ll fit right in.',
];

/** A client's full profile as a sheet. Leave out `onExpress` for someone who is already your client: the "Express interest" box is hidden. */
export function ClientProfile({ client, onClose, onExpress }: { client: Named; onClose: () => void; onExpress?: () => void }) {
  const { root } = useModal(onClose);
  const c = client;
  const isLily = c.id === 'lily';
  const pronoun = c.gender === 'Female' ? 'her' : 'his';
  const about = isLily
    ? LILY_ABOUT
    : [`${c.first} lives in ${c.suburb} and is looking for someone friendly and reliable to help with ${c.tasks.join(', ').toLowerCase()}.`, `${c.first}’s family say the best fit is someone patient who enjoys a chat and is happy to follow ${pronoun} lead.`];
  const fit = [
    { icon: <I.shield size={20} />, text: 'Have experience with wheelchair support, personal care, seizures, behaviour and mealtime management' },
    { icon: <I.thumbUp size={20} />, text: `Can help ${c.first} with ${pronoun} NDIS goals (starting TAFE, staying healthy and getting out with friends more)` },
    { icon: <I.speech size={20} />, text: 'Similar taste in music - both love Queen, Ariana Grande, Fleetwood Mac & Michael Jackson' },
    { icon: <I.heart size={20} />, text: 'Similar personalities (patient, empathetic, organised and reliable)' },
    { icon: <I.cat size={20} />, text: 'Both cat lovers' },
    { icon: <I.person size={20} />, text: 'Both love being outside' },
    { icon: <I.calendar size={20} />, text: 'Free on Mondays and Wednesdays' },
  ];
  const SHARED = ['Wheelchair support', 'Personal care and hygiene', 'Help around the house', 'Out in the community', 'Epilepsy or seizures', 'Behaviour management', 'Mealtime management', 'Patient', 'Empathetic', 'Organised', 'Reliable', 'Gardening', 'Cats', 'Queen', 'Ariana Grande', 'Michael Jackson', 'Fleetwood Mac'];
  const pill = (label: string, icon?: ReactNode) => (
    <li key={label} className="cp-pill" data-match={SHARED.includes(label) || undefined}>
      {icon}
      {label}
    </li>
  );
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  return (
    <Sheet.Root {...root}>
      <Sheet.Content className="cp" closeLabel="Close profile" aria-label={`${c.name} profile`}>
        <div className="cp-grid">
          <div className="cp-main">
            <header className="cp-head">
              <h2 className="cp-name">
                {c.name} <I.shield size={40} className="cp-verified" />
              </h2>
              <p className="cp-meta">
                {c.managedBy} <span aria-hidden>·</span> 30 Hireup bookings since January 2027
              </p>
              <div className="cp-tags">
                <span className="cp-tag">1 support worker</span>
                <span className="cp-tag" data-tone="success">
                  Looking for new workers
                </span>
              </div>
              <ul className="cp-facts">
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
                  <I.checkCircle size={14} /> Joined 3 months ago
                </li>
              </ul>
            </header>
            <StatBar
              items={[
                { caption: 'Wants help with', value: isLily ? 'Help with shopping & getting out' : c.tasks.join(', ') },
                { caption: 'You could earn up to', value: `Approx. ${c.hours} hours per week` },
                { caption: 'Amount', value: `${c.earn.replace('/wk', ' per week')} · $51.31/ph` },
              ]}
            />
            <section className="cp-fit" aria-labelledby="fit-title">
              <h3 id="fit-title">Why you are a good fit</h3>
              <IconList tone="accent" columns={2} items={fit.map((f) => ({ icon: f.icon, label: f.text }))} />
            </section>
            <section className="cp-section">
              <h3 className="cp-h">About</h3>
              <div className="cp-about">
                {about.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </section>
            <section className="cp-section">
              <h3 className="cp-h">Support required</h3>
              <div className="cp-groups">
                <div className="cp-group">
                  <h4>General support</h4>
                  <ul className="cp-pills">
                    {pill('Wheelchair support', <I.wheelchair size={16} />)}
                    {pill('Personal care and hygiene', <I.bath size={16} />)}
                    {pill('Help around the house', <I.house size={16} />)}
                    {pill('Transport', <I.car size={16} />)}
                    {pill('Out in the community', <I.community size={16} />)}
                  </ul>
                </div>
                <div className="cp-group">
                  <h4>Specialised support</h4>
                  <ul className="cp-pills">
                    {pill('Epilepsy or seizures', <I.warning size={16} />)}
                    {pill('Behaviour management', <I.brain size={16} />)}
                    {pill('Mealtime management', <I.meal size={16} />)}
                  </ul>
                </div>
              </div>
            </section>
            <section className="cp-section">
              <h3 className="cp-h">My NDIS support goals</h3>
              <div className="cp-goals">
                <div data-match>
                  <I.book size={24} />
                  <p>I want to do a TAFE course.</p>
                </div>
                <div data-match>
                  <I.heart size={24} />
                  <p>I want to stay healthy and keep my body strong.</p>
                </div>
                <div>
                  <I.smile size={24} />
                  <p>I want to go to the movies and see friends more often.</p>
                </div>
              </div>
            </section>
            <section className="cp-section">
              <h3 className="cp-h">Personal values</h3>
              <ul className="cp-pills">{['Patient', 'Empathetic', 'Organised', 'Reliable', 'Kind'].map((v) => pill(v))}</ul>
            </section>
            <section className="cp-section">
              <h3 className="cp-h">Interests</h3>
              <ul className="cp-pills">
                {pill('Gardening', <I.flower size={16} />)}
                {pill('Cats', <I.cat size={16} />)}
                {pill('Painting', <I.heart size={16} />)}
                {pill('Crime TV shows', <I.book size={16} />)}
                {pill('Sci-fi films', <I.play size={16} />)}
                {pill('Rock music', <I.speech size={16} />)}
                {pill('Latin music', <I.speech size={16} />)}
                {pill('Pop music', <I.speech size={16} />)}
                {pill('Action & adventure books', <I.book size={16} />)}
              </ul>
            </section>
            <section className="cp-section">
              <h3 className="cp-h">Spotify</h3>
              <ul className="cp-pills">
                {['Queen', 'Ariana Grande', 'Michael Jackson', 'Bad Bunny', 'Red Hot Chili Peppers', 'Fleetwood Mac'].map((a) =>
                  pill(
                    a,
                    <span className="cp-artist" aria-hidden>
                      {a
                        .split(' ')
                        .map((w) => w[0])
                        .join('')
                        .slice(0, 2)}
                    </span>,
                  ),
                )}
              </ul>
            </section>
          </div>
          <aside className="cp-side">
            <div className="cp-media">
              <img src={`${PEOPLE}${c.photo}.png`} alt={`${c.name}`} className="cp-photo" />
              <p className="cp-quote">{isLily ? 'Lily loves spending time with her cat Tom, being outdoors and her favourite artist is Queen.' : `${c.first} loves ${c.interests.map((x) => x.label.toLowerCase()).join(' and ')}.`}</p>
            </div>
            {onExpress && (
              <div className="cp-express">
                <p>Express interest in connecting with {c.first}</p>
                <Button variant="inverse" size="sm" onClick={onExpress}>
                  Express interest
                </Button>
              </div>
            )}
            <section className="cp-box">
              <h4>Availability</h4>
              <dl className="cp-days">
                {days.map((d, k) => {
                  const on = k === 0 || k === 2;
                  return (
                    <div key={d} data-on={on || undefined}>
                      <dt>{d}</dt>
                      <dd>{on ? '9:00am - 5:00pm' : 'N/A'}</dd>
                    </div>
                  );
                })}
              </dl>
            </section>
            <section className="cp-box">
              <h4>Other preferences</h4>
              <dl className="cp-prefs">
                <div>
                  <dt>Ok with smoking?</dt>
                  <dd>No</dd>
                </div>
                <div>
                  <dt>Ok with pets?</dt>
                  <dd>Yes</dd>
                </div>
              </dl>
            </section>
          </aside>
        </div>
      </Sheet.Content>
    </Sheet.Root>
  );
}
