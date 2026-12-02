/*
 * Prototype: My Clients, in-life (Figma: In life My Clients).
 */
import { StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { ActionLink, AppShell, Chip, ChipGroup, ToastProvider } from '../index';
import { HelpButton, PanelProvider } from './panels';
import { I, Nav, PEOPLE } from './shared';
import './pages.css';

interface MyClient {
  name: string;
  photo: string;
  managed: string;
  together: number;
  phone: string;
  support: [string, ReactNode][];
  bookings: { title: string; day: string; time: string }[];
}

const CLIENTS: MyClient[] = [
  {
    name: 'Lily G',
    photo: 'lily',
    managed: 'Managed by a family member',
    together: 16,
    phone: '0401 234 567',
    support: [
      ['Personal care and hygiene', <I.bath key="b" />],
      ['Wheelchair support', <I.wheelchair key="w" />],
      ['Help around the house', <I.house key="h" />],
      ['Out in the community', <I.community key="c" />],
      ['Diabetes management', <I.warning key="d" />],
      ['Mental health support', <I.heart key="m" />],
    ],
    bookings: [
      { title: 'Weekly outing', day: 'Tuesdays', time: '10:00am - 12:00pm' },
      { title: 'Weekly hangout', day: 'Thursdays', time: '9:00am - 5:00pm' },
    ],
  },
  {
    name: 'David',
    photo: 'david',
    managed: 'Managed by a Carer',
    together: 8,
    phone: '0401 234 567',
    support: [
      ['Personal care and hygiene', <I.bath key="b" />],
      ['Wheelchair support', <I.wheelchair key="w" />],
      ['Out in the community', <I.community key="c" />],
      ['Diabetes management', <I.warning key="d" />],
      ['Mental health support', <I.heart key="m" />],
    ],
    bookings: [{ title: 'Weekly outing', day: 'Wednesdays', time: '9:00am - 11:30am' }],
  },
];

function ClientCard({ c }: { c: MyClient }) {
  return (
    <article className="mc-card">
      <img src={`${PEOPLE}${c.photo}.png`} alt="" className="mc-photo" />
      <h2 className="mc-name">{c.name}</h2>
      <p className="mc-managed">{c.managed}</p>
      <div className="mc-meta">
        <span>
          <I.calendar size={14} /> {c.together} bookings together
        </span>
        <a href={`tel:${c.phone.replace(/ /g, '')}`}>
          <I.speech size={14} /> {c.phone}
        </a>
      </div>
      <ChipGroup className="mc-chips">
        {c.support.map(([label, icon]) => (
          <Chip key={label} icon={icon} size="sm">
            {label}
          </Chip>
        ))}
      </ChipGroup>
      <section className="mc-upcoming">
        <h3>Upcoming bookings</h3>
        {c.bookings.map((b) => (
          <div key={b.title} className="mc-booking">
            <p className="mc-booking-title">{b.title}</p>
            <p className="mc-booking-row">
              <span>{b.day}</span>
              <span>{b.time}</span>
            </p>
          </div>
        ))}
      </section>
      <div className="mc-links">
        <ActionLink arrow={false} render={<a href="/messages.html" />} nativeButton={false}>
          Send a message <I.message size={14} />
        </ActionLink>
        <ActionLink render={<a href="/bookings.html" />} nativeButton={false}>
          View all bookings
        </ActionLink>
      </div>
    </article>
  );
}

function Clients() {
  return (
    <AppShell nav={<Nav current="clients" />} fab={<HelpButton />}>
      <h1 className="pg-display">My Clients</h1>
      <div className="mc-grid">
        {CLIENTS.map((c) => (
          <ClientCard key={c.name} c={c} />
        ))}
      </div>
      <div className="d0-stack">
        <section className="d0-card d0-promo">
          <img src="/prototypes/day0/supporting-clients.png" alt="" className="d0-promo-img" />
          <div className="d0-promo-body">
            <h2 className="d0-promo-title">Keep supporting your clients through Hireup</h2>
            <p>Move your existing support arrangements to Hireup and your clients get continuity of care under our NDIS registration.</p>
            <ul className="ob-ticks">
              {['We never contact your client', 'No more invoicing', 'No need for your own NDIS registration'].map((t) => (
                <li key={t}>
                  <I.tick size={16} /> {t}
                </li>
              ))}
            </ul>
            <ActionLink>Invite your clients</ActionLink>
          </div>
        </section>
      </div>
    </AppShell>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <PanelProvider>
        <Clients />
      </PanelProvider>
    </ToastProvider>
  </StrictMode>,
);
