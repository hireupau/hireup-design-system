/*
 * Prototype: client My Team (Figma: My team page). Notes and documents to
 * share, the regular support workers, and the external health team.
 */
import { StrictMode, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { ActionLink, AppShell, Avatar, ListGroup, ListRow, PillToggleGroup, ToastProvider, useToast } from '../index';
import { CIMG } from './client-workers';
import { ClientLifeNav, Clip, Phone } from './client-inlife';
import { HelpButton, PanelProvider } from './panels';
import { clientHref, I } from './shared';
import './pages.css';

const AUDIENCE: [string, ReactNode][] = [
  ['Support team', <I.team size={16} key="t" />],
  ['Specific people', <I.user size={16} key="s" />],
  ['Only me', <I.lock size={16} key="o" />],
];

function ShareNotes() {
  const toast = useToast();
  const [who, setWho] = useState('Support team');
  return (
    <section className="pg-section" aria-labelledby="notes-title">
      <h2 id="notes-title" className="pg-section-title">
        Add support documents and notes for your team
      </h2>
      <div className="d0-card ct-notes">
        <p className="ct-lead">Share anything that helps your team support you well, like instructions, routines, tips, or things you like and don’t like.</p>
        <div className="ct-field">
          <p className="ct-label">Upload</p>
          <label className="ct-upload ds-focus-ring">
            <Clip /> Attach a photo, video or document
            <input type="file" className="ds-visually-hidden" />
          </label>
        </div>
        <div className="ct-field">
          <p className="ct-label">Who can see this?</p>
          <div className="ct-share">
            <PillToggleGroup variant="filter" className="ct-who" aria-label="Who can see this?" value={who} onValueChange={setWho} items={AUDIENCE.map(([label, icon]) => ({ value: label, label, icon }))} />
            <ActionLink onClick={() => toast.add({ title: 'Shared', description: `Visible to: ${who}.`, type: 'success' })}>Share</ActionLink>
          </div>
        </div>
      </div>
    </section>
  );
}

interface Member {
  name: string;
  photo: string;
  together: string;
  support: [string, ReactNode][];
  bookings: { title: string; day: string; time: string }[];
}

const TEAM: Member[] = [
  {
    name: 'Jessica M.',
    photo: `${CIMG}jessica.png`,
    together: '16 bookings together',
    support: [
      ['Personal care and hygiene', <I.bath size={14} key="a" />],
      ['Wheelchair support', <I.wheelchair size={14} key="b" />],
      ['Help around the house', <I.house size={14} key="c" />],
      ['Out in the community', <I.community size={14} key="d" />],
      ['Diabetes management', <I.warning size={14} key="e" />],
      ['Mental health support', <I.heart size={14} key="f" />],
    ],
    bookings: [
      { title: 'Weekly outing', day: 'Tuesdays', time: '10:00am - 12:00pm' },
      { title: 'Weekly hangout', day: 'Thursdays', time: '9:00am - 5:00pm' },
    ],
  },
  {
    name: 'Tom G.',
    photo: `${CIMG}tom.png`,
    together: '8 bookings together',
    support: [
      ['Personal care and hygiene', <I.bath size={14} key="a" />],
      ['Wheelchair support', <I.wheelchair size={14} key="b" />],
      ['Out in the community', <I.community size={14} key="d" />],
      ['Diabetes management', <I.warning size={14} key="e" />],
      ['Mental health support', <I.heart size={14} key="f" />],
    ],
    bookings: [{ title: 'Weekly doctor’s appointment transport with Tom', day: 'Wednesdays', time: '9:00am - 11:30am' }],
  },
];

function MemberCard({ m }: { m: Member }) {
  return (
    <article className="d0-card ct-member">
      <div className="ct-member-head">
        <img src={m.photo} alt="" className="ct-photo" />
        <h3 className="cw-name">
          {m.name} <I.shield size={22} className="cp-verified" />
        </h3>
        <p className="pg-label">Disability Support Worker</p>
      </div>
      <div className="ct-facts">
        <span>
          <I.calendar size={16} /> {m.together}
        </span>
        <span>
          <Phone /> 0401 234 567
        </span>
      </div>
      <ul className="cw-chips">
        {m.support.map(([s, icon]) => (
          <li key={s}>
            {icon} {s}
          </li>
        ))}
      </ul>
      <div className="ct-bookings">
        <h4>Bookings</h4>
        {m.bookings.map((b) => (
          <div key={b.title} className="ct-booking">
            <p className="ct-booking-title">{b.title}</p>
            <p className="pg-label">
              <span>{b.day}</span>
              <span>{b.time}</span>
            </p>
          </div>
        ))}
      </div>
      <div className="ct-actions">
        <ActionLink size="lg" render={<a href={clientHref('bookings')} />} nativeButton={false}>
          View all bookings
        </ActionLink>
        <ActionLink size="lg" arrow={false}>
          Send a message <I.message size={16} />
        </ActionLink>
      </div>
    </article>
  );
}

function Team() {
  return (
    <AppShell className="cd-page" nav={<ClientLifeNav current="clients" />} fab={<HelpButton />}>
      <h1 className="pg-display">My Team</h1>
      <ShareNotes />

      <section className="pg-section" aria-labelledby="team-title">
        <div>
          <h2 id="team-title" className="pg-section-title">
            Support team
          </h2>
          <p className="pg-label">Your regular Hireup support workers.</p>
        </div>
        <div className="cd-workers">
          {TEAM.map((m) => (
            <MemberCard key={m.name} m={m} />
          ))}
        </div>
        <ListGroup>
          <ListRow leading={<img src={`${CIMG}invite.png`} alt="" className="ci-thumb" />} title="Working with anyone outside Hireup?" description="Bring them into Hireup so we can help you manage your schedule." action={<ActionLink arrow={false}>Invite a worker</ActionLink>} />
        </ListGroup>
      </section>

      <section className="pg-section" aria-labelledby="health-title">
        <h2 id="health-title" className="pg-section-title">
          Health team — External
        </h2>
        <ListGroup>
          {[
            ['Dr Anna Nguyen', 'General Practitioner', 'AN'],
            ['Dr Oliver Wills', 'Physiotherapist', 'OW'],
          ].map(([name, role, initials]) => (
            <ListRow
              key={name}
              leading={<Avatar fallback={initials} alt="" size="lg" />}
              title={name}
              description={role}
              action={
                <a href="tel:0401234567" className="ct-phone ds-focus-ring">
                  <Phone size={14} /> 0401 234 567
                </a>
              }
            />
          ))}
        </ListGroup>
      </section>
    </AppShell>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <PanelProvider>
        <Team />
      </PanelProvider>
    </ToastProvider>
  </StrictMode>,
);
