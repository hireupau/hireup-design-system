/*
 * Client side: support workers the client can browse, and the client's
 * modals (Figma: Client flow). Same styles as the worker side.
 * - WorkerCard: Day 0 dashboard card
 * - PickCard: "Our top picks" card on Explore support
 * - WorkerSummary: side panel shown from View profile
 * - WorkerProfile: full profile, full screen
 * - RequestConnection, PostRequest (+ summary), WelcomeDialog, TwoWaysDialog
 */
import { useState, type ReactNode } from 'react';
import { ActionLink, Button, Pill, PillGroup, IconList, Select, SidePanel, StatBar, Tag, Textarea, StepList, Dialog, Sheet } from '../index';
import { XIcon } from '../components/icons';
import { CloseButton, useModal } from './inlife-clients';
import { I, PEOPLE } from './shared';

export const CIMG = '/prototypes/client/';

export interface Worker {
  id: string;
  name: string;
  first: string;
  photo: string;
  bookings: string;
  replies: string;
  days: string;
  chips: string[];
  bio: string;
  available: string[];
  fit: string[];
  pronoun: 'she' | 'he';
}

export const WORKERS: Worker[] = [
  {
    id: 'jessica',
    name: 'Jessica M.',
    first: 'Jessica',
    photo: `${CIMG}jessica.png`,
    bookings: '24 Hireup bookings since May 2026',
    replies: 'Replies within an hour',
    days: 'Wed-Fri',
    chips: ['Wheelchair support', 'Transport'],
    bio: 'Hi, I’m Jess! I’m confident with car transfers and can help around the house. I’m calm and patient, love a chat, and you’ll often find me in the garden with my cat Pickles.',
    available: ['Cooking & grocery shop', 'Help around the house', 'Out and about'],
    fit: ['Similar personalities', 'Similar taste in music', 'Can help you with your NDIS goals'],
    pronoun: 'she',
  },
  {
    id: 'tom',
    name: 'Tom G.',
    first: 'Tom',
    photo: `${CIMG}tom.png`,
    bookings: '30 Hireup bookings since Jul 2026',
    replies: 'Replies within an hour',
    days: 'Wed-Fri',
    chips: ['Wheelchair support'],
    bio: 'Hi there, I’m Tommy - easygoing and always up for a laugh. I’m patient with transfers and love getting out of the house. Big footy fan and a decent cook.',
    available: ['Cooking & grocery shop', 'Help around the house'],
    fit: ['Both like being outside', 'Similar taste in music'],
    pronoun: 'he',
  },
  {
    id: 'miriam',
    name: 'Miriam R.',
    first: 'Miriam',
    photo: `${CIMG}miriam.png`,
    bookings: '81 Hireup bookings since Apr 2026',
    replies: 'Replies within a day',
    days: 'Mon-Fri',
    chips: ['Wheelchair support'],
    bio: 'Hi I’m Miriam and I have 6 years supporting people with transfers, including clients with MS. My van fits most chairs. Organised, a bit of a chatterbox, and I love baking.',
    available: ['Out in the community', 'Cooking & grocery shop'],
    fit: ['Similar personalities', 'Can help you with your NDIS goals'],
    pronoun: 'she',
  },
  {
    id: 'liam',
    name: 'Liam W.',
    first: 'Liam',
    photo: `${CIMG}liam.png`,
    bookings: '8 Hireup bookings since Nov 2026',
    replies: 'Replies within a day',
    days: 'Tue-Fri',
    chips: ['Wheelchair support', 'Certificate IV in Disability Support', 'Transport'],
    bio: 'Hey, I’m Liam. New to Hireup but not to support work. Laid-back, reliable and happy to fit your routine. Usually at the beach or trying a new recipe.',
    available: ['Cooking & grocery shop', 'Help around the house', 'Out in the community'],
    fit: ['Similar personalities', 'Both like being outside', 'Similar taste in music'],
    pronoun: 'he',
  },
  {
    id: 'sasha',
    name: 'Sasha B.',
    first: 'Sasha',
    photo: `${CIMG}sasha.png`,
    bookings: '26 Hireup bookings since Aug 2026',
    replies: 'Replies within a few hours',
    days: 'Thur-Fri',
    chips: ['Wheelchair support', 'Bachelor of Social Science', 'Transport'],
    bio: 'Hi, Sasha here.',
    available: ['Help around the house', 'Out in the community'],
    fit: ['Similar personalities', 'Both speak English and Italian'],
    pronoun: 'she',
  },
];
export const workerById = (id: string | null) => WORKERS.find((w) => w.id === id) ?? null;

const CHIP_ICON: Record<string, ReactNode> = {
  'Wheelchair support': <I.wheelchair size={14} />,
  Transport: <I.car size={14} />,
};
const chipIcon = (c: string) => CHIP_ICON[c] ?? <I.certificate size={14} />;
const FIT_ICON = [<I.heart size={14} key="h" />, <I.speech size={14} key="s" />, <I.thumbUp size={14} key="t" />];

/* ── Cards ───────────────────────────────────────────────────────────── */

function WorkerHead({ w, size = 'md' }: { w: Worker; size?: 'md' | 'lg' }) {
  return (
    <header className="cw-head" data-size={size}>
      <img src={w.photo} alt="" className="cw-photo" />
      <div>
        <h3 className="cw-name">
          {w.name} <I.shield size={22} className="cp-verified" />
        </h3>
        <p className="cw-meta">{size === 'lg' ? `${w.bookings} • ${w.replies}` : w.bookings}</p>
        {size === 'md' && <p className="cw-meta">{w.replies}</p>}
      </div>
    </header>
  );
}

/** Toast once a worker's request is accepted: the chat is open, with a link to it. */
export function acceptToast(w: Worker, href: string) {
  return {
    title: `Connected with ${w.first}`,
    description: (
      <>
        You can message each other now. <a href={href}>Start a chat</a>
      </>
    ),
    type: 'success' as const,
  };
}

/** Toast after a connection request: says what happens next and links into the chat. */
export function connectToast(w: Worker, href: string) {
  return {
    title: `Request sent to ${w.first}`,
    description: (
      <>
        You can message each other once {w.first} accepts. <a href={href}>Start a chat</a>
      </>
    ),
    type: 'success' as const,
  };
}

export function WorkerCard({ w, onExpress }: { w: Worker; onExpress: () => void }) {
  return (
    <article className="cw-card">
      <WorkerHead w={w} />
      <ul className="cw-chips">
        <li>
          <I.calendar size={14} /> {w.days}
        </li>
        <li>
          {chipIcon(w.chips[0])} {w.chips[0]}
        </li>
      </ul>
      <p className="cw-bio">{w.bio}</p>
      <div className="ex-block">
        <h4>Available for support requests</h4>
        <p>{w.available.slice(0, 2).join(' • ')}</p>
      </div>
      <ActionLink onClick={onExpress}>Connect with {w.first}</ActionLink>
    </article>
  );
}

/** A worker who could support the client. `compact`: the narrower two-up card (photo beside the name). */
export function PickCard({ w, onView, onConnect, compact, actionLabel = 'Connect', showBio = true }: { w: Worker; onView: () => void; onConnect: () => void; compact?: boolean; actionLabel?: string; showBio?: boolean }) {
  const [hidden, setHidden] = useState(false);
  const [fav, setFav] = useState(false);
  if (hidden) return null;
  return (
    <article className="cw-pick" data-compact={compact || undefined}>
      {compact ? <WorkerHead w={w} /> : <img src={w.photo} alt="" className="cw-pick-photo" />}
      <div className="cw-pick-body">
        {!compact && (
          <>
            <h3 className="cw-name">
              {w.name} <I.shield size={22} className="cp-verified" />
            </h3>
            <p className="cw-meta">
              {w.bookings} • {w.replies}
            </p>
          </>
        )}
        <ul className="cw-chips">
          <li>
            <I.calendar size={14} /> {w.days}
          </li>
          {w.chips.map((c) => (
            <li key={c}>
              {chipIcon(c)} {c}
            </li>
          ))}
        </ul>
        {showBio && <p className="cw-bio">{w.bio}</p>}
        <div className="ex-block">
          <h4>Available for support requests</h4>
          <p>{w.available.join(' • ')}</p>
        </div>
        <div className="cw-fit">
          <h4>Why they are a good fit</h4>
          <IconList tone="accent" columns={compact ? 1 : 2} items={w.fit.map((f, i) => ({ icon: FIT_ICON[i % 3], label: f }))} />
        </div>
        <div className="cw-actions">
          <Button variant="ghost" size="sm" onClick={() => setHidden(true)}>
            <XIcon width={16} height={16} aria-hidden="true" /> Not for me
          </Button>
          <Button variant="ghost" size="sm" aria-pressed={fav} onClick={() => setFav((x) => !x)}>
            <I.heart size={18} /> {fav ? 'Favourited' : 'Favourite'}
          </Button>
          <span className={compact ? 'cw-break' : 'cw-spacer'} />
          <ActionLink arrow={false} onClick={onView}>
            View profile
          </ActionLink>
          <ActionLink arrow={false} onClick={onConnect}>
            {actionLabel}
          </ActionLink>
        </div>
      </div>
    </article>
  );
}

/* ── Side panel summary (View profile) ───────────────────────────────── */

export function WorkerSummary({ w, onFull, onConnect, onClose }: { w: Worker; onFull: () => void; onConnect: () => void; onClose: () => void }) {
  return (
    <SidePanel.Root label={`${w.name} summary`} onClose={onClose} className="cw-panel">
      <SidePanel.Section>
        <div className="cw-panel-head">
          <img src={w.photo} alt="" className="cw-panel-photo" />
          <h2 className="cw-panel-name">
            {w.name} <I.shield size={20} className="cp-verified" />
          </h2>
          <p className="cw-role">Disability Support Worker</p>
          <p className="cw-meta">{w.bookings}</p>
          <div className="pn-tags">
            <Tag tone="muted">7 clients</Tag>
            <Tag>Open to work</Tag>
          </div>
          <ActionLink onClick={onFull}>View full profile</ActionLink>
          <Button variant="primary" className="cw-wide" onClick={onConnect}>
            Connect with {w.first}
          </Button>
        </div>
      </SidePanel.Section>
      <SidePanel.Section title="Why they are a good fit">
        <ul className="cw-list cw-list-fit">
          {['Similar personalities (patient, empathetic, organised and reliable)', 'Similar taste in music - both love Queen, Ariana Grande, Fleetwood Mac & Michael Jackson', 'Both love being outside', 'Can help you with your NDIS goals'].map((t, i) => (
            <li key={t}>
              {FIT_ICON[i % 3]}
              <span>{t}</span>
            </li>
          ))}
        </ul>
      </SidePanel.Section>
      <SidePanel.Section title="Support offered">
        <ul className="cp-pills">
          {['Wheelchair support', 'Transport', 'Personal care and hygiene', 'Help around the house', 'Out in the community'].map((p, i) => (
            <li key={p} className="cp-pill" data-match={i < 2 || undefined}>
              {p}
            </li>
          ))}
        </ul>
      </SidePanel.Section>
      <SidePanel.Section title="Qualifications">
        <ul className="cw-list">
          {['Bachelor of Social Science (Ageing and Disability)', 'Certificate IV in Mental Health', 'Certificate IV in Disability Support', 'Diploma of Allied Health Assistance'].map((q) => (
            <li key={q}>
              <I.certificate size={16} /> <span>{q}</span>
            </li>
          ))}
        </ul>
      </SidePanel.Section>
      <SidePanel.Section title={`NDIS goals ${w.pronoun} can support`}>
        <ul className="cw-list">
          <li data-match>
            <I.book size={16} /> <span>Study and work</span>
          </li>
          <li data-match>
            <I.heart size={16} /> <span>Health and wellbeing</span>
          </li>
          <li>
            <I.smile size={16} /> <span>Building independence</span>
          </li>
        </ul>
      </SidePanel.Section>
    </SidePanel.Root>
  );
}

/* ── Full worker profile ─────────────────────────────────────────────── */

export function WorkerProfile({ w, onClose, onConnect, connectLabel }: { w: Worker; onClose: () => void; onConnect: () => void; connectLabel?: string }) {
  const { root } = useModal(onClose);
  const pill = (label: string, match?: boolean, icon?: ReactNode) => (
    <li key={label} className="cp-pill" data-match={match || undefined}>
      {icon}
      {label}
    </li>
  );
  const isJess = w.id === 'jessica';
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  return (
    <Sheet.Root {...root}>
      <Sheet.Content className="cp" closeLabel="Close profile" aria-label={`${w.name} profile`}>
        <div className="cp-grid">
          <div className="cp-main">
            <header className="cp-head">
              <h2 className="cp-name">
                {w.name} <I.shield size={40} className="cp-verified" />
              </h2>
              <p className="cp-meta">Disability Support Worker</p>
              <p className="cw-meta">{w.bookings}</p>
              <div className="pn-tags">
                <Tag tone="muted">3 clients</Tag>
                <Tag>Open to work</Tag>
              </div>
              <ul className="cp-facts">
                <li>
                  <I.person size={14} /> {w.pronoun === 'she' ? 'Female' : 'Male'}
                </li>
                <li>
                  <I.cake size={14} /> 25–35 years old
                </li>
                <li>
                  <I.speech size={14} /> English & Auslan
                </li>
                <li>
                  <I.pin size={14} /> Inner West (within 10km)
                </li>
                <li>
                  <I.checkCircle size={14} /> 4 years experience
                </li>
              </ul>
            </header>
            <StatBar
              className="cw-stats"
              items={[
                { caption: 'Can support', value: 'Personal care, wheelchair, getting out, behaviour management and meal management.' },
                { caption: 'Availability', value: 'Mondays & Wednesdays' },
              ]}
            />
            <section className="cp-fit">
              <h3>Why you are a good fit</h3>
              <IconList
                tone="accent"
                columns={2}
                items={([
                  [<I.shield size={20} key="a" />, `${w.first} has experience with wheelchair support, personal care, seizures, behaviour and mealtime management`],
                  [<I.speech size={20} key="b" />, 'Similar taste in music - both love Queen, Ariana Grande, Fleetwood Mac & Michael Jackson'],
                  [<I.heart size={20} key="c" />, 'Similar personalities (patient, empathetic, organised and reliable)'],
                  [<I.calendar size={20} key="d" />, 'Free on Mondays and Wednesdays'],
                  [<I.cat size={20} key="e" />, 'Both cat lovers'],
                  [<I.person size={20} key="f" />, 'Both love being outside'],
                  [<I.thumbUp size={20} key="g" />, 'Can help you with your NDIS goals'],
                ] as [ReactNode, string][]).map(([icon, label]) => ({ icon, label }))}
              />
            </section>
            <section className="cp-section">
              <h3 className="cp-h">About</h3>
              <div className="cp-about">
                <p>
                  {isJess
                    ? 'Hi, I’m Jessica! I’ve been a support worker for 4 years, mostly with adults with cerebral palsy and other physical disabilities. I have a Bachelor of Social Science (Ageing and Disability) and a Cert IV in Disability Support, and I speak English and Auslan. I’m experienced with personal care, mealtime management and epilepsy support.'
                    : w.bio}
                </p>
                <p>I’m big on letting people do things their way. I’m there to help, not take over. I love supporting people with their goals, whether that’s starting a course, getting stronger or simply getting out into the community more. I’m calm, patient and organised, and I’m always up for a laugh.</p>
              </div>
            </section>
            {isJess && (
              <section className="cp-section">
                <h3 className="cp-h">Video intro</h3>
                <div className="cw-video">
                  <img src={`${PEOPLE}jessica-video.png`} alt="" />
                  <span className="cw-play" aria-hidden>
                    <I.play size={22} />
                  </span>
                  <span className="cw-caption">Hi, I’m Jessica. I’ve been a support worker…</span>
                </div>
              </section>
            )}
            <section className="cp-section">
              <h3 className="cp-h">Support offered</h3>
              <div className="cp-groups">
                <div className="cp-group">
                  <h4>General support</h4>
                  <ul className="cp-pills">
                    {pill('Wheelchair support', true, <I.wheelchair size={16} />)}
                    {pill('Personal care and hygiene', true, <I.bath size={16} />)}
                    {pill('Help around the house', true, <I.house size={16} />)}
                    {pill('Out in the community', true, <I.community size={16} />)}
                    {pill('Transport', true, <I.car size={16} />)}
                    {pill('Diabetes management', false, <I.warning size={16} />)}
                    {pill('Mental health support', false, <I.heart size={16} />)}
                  </ul>
                </div>
                <div className="cp-group">
                  <h4>Specialised support</h4>
                  <ul className="cp-pills">
                    {pill('Allergies', false, <I.warning size={16} />)}
                    {pill('Epilepsy or seizures', true, <I.warning size={16} />)}
                    {pill('Bowel care', false, <I.warning size={16} />)}
                    {pill('Behaviour management', true, <I.brain size={16} />)}
                    {pill('Mealtime management', true, <I.meal size={16} />)}
                  </ul>
                </div>
              </div>
            </section>
            <section className="cp-section">
              <h3 className="cp-h">NDIS goals {w.pronoun} can support</h3>
              <div className="cp-goals">
                <div data-match>
                  <I.book size={24} />
                  <p>Study and work</p>
                </div>
                <div data-match>
                  <I.heart size={24} />
                  <p>Health and wellbeing</p>
                </div>
                <div>
                  <I.smile size={24} />
                  <p>Building independence</p>
                </div>
              </div>
            </section>
            <section className="cp-section">
              <h3 className="cp-h">Personal values</h3>
              <ul className="cp-pills">{['Patient', 'Empathetic', 'Easy-going', 'Organised', 'Reliable', 'Kind'].map((v, i) => pill(v, i !== 2 && i !== 5))}</ul>
            </section>
            <section className="cp-section">
              <h3 className="cp-h">Interests</h3>
              <ul className="cp-pills">
                {pill('Gardening', true, <I.flower size={16} />)}
                {pill('Cats', true, <I.cat size={16} />)}
                {pill('Painting', true, <I.heart size={16} />)}
                {pill('Crime TV shows', false, <I.book size={16} />)}
                {pill('Sci-fi films', false, <I.play size={16} />)}
                {pill('Rock music', false, <I.speech size={16} />)}
              </ul>
            </section>
            <section className="cp-section">
              <h3 className="cp-h">Spotify</h3>
              <ul className="cp-pills">
                {['Michael Jackson', 'Queen', 'Ariana Grande', 'Fleetwood Mac', 'ABBA', 'Harry Styles'].map((a, i) =>
                  pill(
                    a,
                    i < 4,
                    <span className="cp-artist" aria-hidden>
                      {a
                        .split(' ')
                        .map((x) => x[0])
                        .join('')
                        .slice(0, 2)}
                    </span>,
                  ),
                )}
              </ul>
            </section>
            <section className="cp-section">
              <h3 className="cp-h">Community feedback</h3>
              <div className="cw-feedback">
                <figure>
                  <img src={`${PEOPLE}james.png`} alt="" />
                  <figcaption>
                    <p>{w.first} is friendly and I enjoy our sessions together.</p>
                    <span>James O, 19 January 2023</span>
                  </figcaption>
                </figure>
                <figure>
                  <img src={`${PEOPLE}leila-feedback.png`} alt="" />
                  <figcaption>
                    <p>She’s great!</p>
                    <span>Leila L, 23 Aug 2022</span>
                  </figcaption>
                </figure>
              </div>
              <h4 className="cw-sub">Top compliments</h4>
              <ul className="cp-pills">
                {[
                  ['Good communicator', 6],
                  ['Punctual', 2],
                  ['Safe Driver', 3],
                  ['Proactive', 1],
                  ['Follows instructions', 1],
                ].map(([c, n]) => (
                  <li key={c} className="cp-pill">
                    {c} <span className="cw-count">+{n}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
          <aside className="cp-side">
            <div className="cp-media">
              <img src={w.photo} alt={w.name} className="cp-photo" />
              <p className="cp-quote">{isJess ? 'Jessica loves gardening and her cat, Pickles. Her go-to karaoke song is Don’t Stop Me Now.' : `${w.first} loves a chat and getting outdoors.`}</p>
            </div>
            <div className="cp-express">
              <p>Ready to connect with {w.first}?</p>
              <Button variant="inverse" size="sm" onClick={onConnect}>
                {connectLabel ?? `Connect with ${w.first}`}
              </Button>
            </div>
            <section className="cp-box">
              <h4>Availability</h4>
              <dl className="cp-days">
                {days.map((d, k) => {
                  const on = k < 4;
                  return (
                    <div key={d} data-on={on || undefined}>
                      <dt>{d}</dt>
                      <dd>{on ? (k === 1 ? '1:00pm - 5:00pm' : '9:00am - 5:00pm') : 'N/A'}</dd>
                    </div>
                  );
                })}
              </dl>
            </section>
            <section className="cp-box">
              <h4>Verified documents</h4>
              <ul className="cw-list">
                {['NDIS Worker Screening Check', 'National police check', 'First Aid and CPR', 'Working with Children Check', 'Driver’s licence'].map((d) => (
                  <li key={d}>
                    <I.shield size={16} /> <span>{d}</span>
                  </li>
                ))}
              </ul>
            </section>
            <section className="cp-box">
              <h4>Qualifications</h4>
              <ul className="cw-list">
                {['Bachelor of Social Science (Ageing and Disability)', 'Certificate IV in Mental Health', 'Certificate IV in Disability Support', 'Diploma of Allied Health Assistance'].map((q) => (
                  <li key={q}>
                    <I.certificate size={16} /> <span>{q}</span>
                  </li>
                ))}
              </ul>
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

/* ── Request forms ───────────────────────────────────────────────────── */

function Pills({ label, options, initial }: { label: string; options: string[]; initial: string[] }) {
  const [on, setOn] = useState(initial);
  return (
    <fieldset className="cr-group">
      <legend>{label}</legend>
      <PillGroup>
        {options.map((o) => (
          <Pill key={o} pressed={on.includes(o)} onPressedChange={() => setOn((x) => (x.includes(o) ? x.filter((y) => y !== o) : [...x, o]))}>{o}</Pill>
        ))}
      </PillGroup>
    </fieldset>
  );
}

function SupportForm({ noteLabel }: { noteLabel: string }) {
  return (
    <>
      <header className="cr-intro">
        <h3>Tell us about the support needed</h3>
        <p>This helps them understand the job before they accept.</p>
      </header>
      <Pills label="What support do you need?" options={['Education, training, and employment', 'Transport', 'In home care', 'Cooking and grocery shop', 'Therapy support', 'Personal care and hygiene', 'Specialised support']} initial={['In home care', 'Cooking and grocery shop']} />
      <Pills label="Which days?" options={['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday', 'Public holidays']} initial={['Monday', 'Wednesday']} />
      <Pills label="What time of day?" options={['Mornings', 'Afternoons', 'Evening', 'Sleepover', 'Flexible']} initial={['Mornings', 'Flexible']} />
      <div className="cr-two">
        <Select label="How often?" size="lg" defaultValue="weekly" items={[{ value: 'weekly', label: 'Weekly' }, { value: 'fortnightly', label: 'Fortnightly' }, { value: 'once', label: 'One-off' }]} />
        <Select label="How many hours per session?" size="lg" defaultValue="2-3" items={['1-2', '2-3', '3-5', '5+'].map((v) => ({ value: v, label: `${v} hours` }))} />
      </div>
      <label className="im-field cr-note">
        <span>
          {noteLabel} <small>(optional)</small>
        </span>
        <Textarea rows={4} placeholder="E.g. I’d like help with my weekly shop and getting out to the movies. I use a wheelchair." />
      </label>
    </>
  );
}

function HowItWorks({ steps }: { steps: [string, string?][] }) {
  return (
    <section className="cr-how">
      <h3>How it works</h3>
      <StepList variant="numbered" items={steps.map(([title, description]) => ({ title, description }))} />
    </section>
  );
}

function FormDialog({ title, onClose, foot, children }: { title: string; onClose: () => void; foot: (close: () => void) => ReactNode; children: ReactNode }) {
  const { close, root } = useModal(onClose);
  return (
    <Dialog.Root {...root}>
      <Dialog.Content size="lg" showClose={false} className="im-dialog fl-dialog cr-dialog" aria-label={title}>
        <header className="fd-head">
          <h2 className="fd-title">{title}</h2>
          <CloseButton onClick={close} />
        </header>
        <div className="fd-body cr-body">{children}</div>
        <footer className="fd-foot">{foot(close)}</footer>
      </Dialog.Content>
    </Dialog.Root>
  );
}

export function RequestConnection({ w, onClose, onSent }: { w: Worker; onClose: () => void; onSent: () => void }) {
  return (
    <FormDialog
      title="Request a connection"
      onClose={onClose}
      foot={(close) => (
        <>
          <span />
          <Button
            variant="primary"
            size="lg"
            onClick={() => {
              onSent();
              close();
            }}
          >
            Request connection
          </Button>
        </>
      )}
    >
      <div className="cr-who">
        <img src={w.photo} alt="" />
        <div>
          <h3>Connect with {w.name}</h3>
          <p>Usually {w.replies.toLowerCase()}</p>
        </div>
      </div>
      <SupportForm noteLabel={`Add a note for ${w.first}`} />
      <HowItWorks
        steps={[
          [`${w.first} reviews your request.`, 'You’ll hear back within 48-72 hours.'],
          ['You can message each other.', `Once ${w.pronoun} accepts, you can chat and sort out the details.`],
          ['Set up a Meet & Greet (optional).', 'A free 15 minute video call to check if you’re a good fit.'],
          ['Book your first session.'],
        ]}
      />
    </FormDialog>
  );
}

export function PostRequest({ onClose, onSubmitted, initialSummary = false }: { onClose: () => void; onSubmitted: () => void; initialSummary?: boolean }) {
  const [summary, setSummary] = useState(initialSummary);
  if (summary)
    return (
      <FormDialog
        title="Request summary"
        onClose={onClose}
        foot={(close) => (
          <>
            <Button variant="ghost" onClick={() => setSummary(false)}>
              Back
            </Button>
            <Button
              variant="primary"
              size="lg"
              onClick={() => {
                onSubmitted();
                close();
              }}
            >
              Submit
            </Button>
          </>
        )}
      >
        <div className="cr-summary">
          <h3>Weekly support on Monday and Wednesday</h3>
          <p className="cr-date">Created on 4 November 2026</p>
          <p className="cr-filled">We filled in parts of this request using your profile.</p>
          <dl>
            <dt>Support needs</dt>
            <dd>Epilepsy or seizures experience, behaviour management, mealtime management, wheelchair support</dd>
            <dt>Tasks</dt>
            <dd>In home care, Cooking and grocery shop</dd>
            <dt>Support days, times & frequency</dt>
            <dd>Monday mornings, Wednesday mornings, flexible, weekly, 2-3 hours</dd>
            <dt>Preferences</dt>
            <dd>Non-smoker & comfortable with pets.</dd>
          </dl>
          <label className="im-field cr-note">
            <span>
              Additional notes <small>(optional)</small>
            </span>
            <Textarea rows={4} placeholder="E.g. I need flexibility with the support days. Some days I might need to start at 8am or finish later at 6pm." />
          </label>
        </div>
      </FormDialog>
    );
  return (
    <FormDialog
      title="Post a request"
      onClose={onClose}
      foot={() => (
        <>
          <span />
          <Button variant="primary" size="lg" onClick={() => setSummary(true)}>
            Next
          </Button>
        </>
      )}
    >
      <SupportForm noteLabel="Additional notes" />
      <HowItWorks
        steps={[
          ['All suitable people will see your request.', 'You’ll hear back within 48-72 hours.'],
          ['You pick from a list of people.', 'Once they accept, you can chat and sort out the details.'],
          ['Set up a Meet & Greet (optional).', 'A free 15 minute video call to check if you’re a good fit.'],
          ['Book your first session.'],
        ]}
      />
    </FormDialog>
  );
}

/* ── Intro dialogs ───────────────────────────────────────────────────── */

function PhotoDialog({ label, photo, onClose, children, className = '' }: { label: string; photo: string; onClose: () => void; children: (close: () => void) => ReactNode; className?: string }) {
  const { close, root } = useModal(onClose);
  return (
    <Dialog.Root {...root}>
      <Dialog.Content size="lg" showClose={false} className={`im-dialog cr-photo-dialog ${className}`} aria-label={label}>
        <img src={photo} alt="" className="cr-photo" />
        <div className="cr-photo-body">{children(close)}</div>
      </Dialog.Content>
    </Dialog.Root>
  );
}

export function WelcomeDialog({ onClose }: { onClose: () => void }) {
  return (
    <PhotoDialog label="Welcome to Hireup" photo={`${CIMG}welcome.png`} onClose={onClose}>
      {(close) => (
        <>
          <h2 className="cr-title">Welcome to Hireup</h2>
          <p className="cr-lead">Find and manage your support workers, all in one place.</p>
          <ul className="co-ticks">
            {['Track your budget and stay on top of your plan', 'Connect with workers who suit your needs and preferences', 'Set up a regular roster or book one-off shifts.'].map((t) => (
              <li key={t}>
                <I.tick size={18} /> {t}
              </li>
            ))}
          </ul>
          <Button variant="primary" className="cr-center" onClick={close}>
            Get started
          </Button>
        </>
      )}
    </PhotoDialog>
  );
}

export function TwoWaysDialog({ onClose }: { onClose: () => void }) {
  return (
    <PhotoDialog label="Two ways to find the right support for you" photo={`${CIMG}two-ways-v2.png`} onClose={onClose} className="cr-ways-dialog">
      {(close) => (
        <>
          <h2 className="cr-title">Two ways to find the right support for you</h2>
          <ul className="cr-ways">
            <li>
              <span>
                <I.search size={28} />
              </span>
              <div>
                <strong>Browse workers yourself</strong>
                <p>See workers matched to the needs in your profile, and choose who you’d like to connect with.</p>
              </div>
            </li>
            <li>
              <span>
                <I.send size={28} />
              </span>
              <div>
                <strong>Post a request</strong>
                <p>Tell us what you need help with. We’ll use your profile to find suitable workers, and you’ll hear from the ones who are free.</p>
              </div>
            </li>
          </ul>
          <Button variant="primary" className="cr-right" onClick={close}>
            Find support
          </Button>
        </>
      )}
    </PhotoDialog>
  );
}
