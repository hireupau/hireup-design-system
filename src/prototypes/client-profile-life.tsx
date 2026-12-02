/*
 * Prototype: client My Profile, in life after connection. The same layout as
 * the worker's My Profile (content column + always-open summary panel), filled
 * in for Lily, a client with a support team.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ActionLink, AppShell, Avatar, Button, Callout, Chip, ChipGroup, IconList, IconTile, KeyValueList, ListGroup, ListRow, ProfileHeader, QuoteCard, SidePanel, Tag, ToastProvider } from '../index';
import { CIMG } from './client-workers';
import { HelpButton, PanelProvider } from './panels';
import { ClientNav, clientHref, I, PEOPLE } from './shared';
import './pages.css';

const ARTISTS = ['Queen', 'Ariana Grande', 'Fleetwood Mac', 'Michael Jackson', 'Dua Lipa', 'Tame Impala'];
const initialsOf = (name: string) =>
  name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2);

const TEAM = [
  { id: 'jessica', name: 'Jessica M.', when: 'Tuesdays & Thursdays · since September 2026', initials: 'JM' },
  { id: 'tom', name: 'Tom G.', when: 'Wednesday mornings · since October 2026', initials: 'TG' },
  { id: 'liam', name: 'Liam W.', when: 'Waiting to accept Wednesday lunch', initials: 'LW', pending: true },
];

function ProfilePanel() {
  return (
    <SidePanel.Root label="Profile summary">
      <SidePanel.Section>
        <ProfileHeader
          variant="profile"
          photo={`${PEOPLE}lily-photo.png`}
          initials="LS"
          title="Lily S"
          subtitle="Hireup client"
          meta={['18 Hireup bookings since November 2026']}
          tags={
            <>
              <Tag tone="muted">3 support workers</Tag>
              <Tag>Managed by family</Tag>
            </>
          }
        />
      </SidePanel.Section>
      <SidePanel.Section title="Personal details" meta="Your support team can see these">
        <IconList
          tone="strong"
          items={[
            { icon: <I.person />, label: 'Female' },
            { icon: <I.cake />, label: '24 years old' },
            { icon: <I.speech />, label: 'English & Italian' },
            { icon: <I.pin />, label: 'Surry Hills' },
            { icon: <I.wheelchair />, label: 'Uses a wheelchair' },
          ]}
        />
      </SidePanel.Section>
      <SidePanel.Section title="Support schedule" meta="Updated 23 November 2026">
        <KeyValueList
          items={[
            { label: 'Monday', value: 'Not covered' },
            { label: 'Tuesday', value: '10:00am - 12:00pm' },
            { label: 'Wednesday', value: '9:00am - 3:00pm' },
            { label: 'Thursday', value: '9:00am - 11:00am' },
            { label: 'Friday', value: 'N/A' },
            { label: 'Saturday', value: 'N/A' },
            { label: 'Sunday', value: 'N/A' },
          ]}
        />
        <ActionLink render={<a href={clientHref('bookings')} />} nativeButton={false}>
          See my bookings
        </ActionLink>
      </SidePanel.Section>
      <SidePanel.Section title="Shared with my team">
        <IconList
          tone="strong"
          items={['Behaviour Support Plan', 'Mealtime management plan', 'Morning routine and transfers', 'Emergency contacts'].map((label) => ({ icon: <I.file />, label }))}
        />
        <ActionLink render={<a href={clientHref('clients')} />} nativeButton={false}>
          Manage what’s shared
        </ActionLink>
      </SidePanel.Section>
      <SidePanel.Section title="Worker preferences">
        <KeyValueList
          variant="strong"
          items={[
            { label: 'Worker gender', value: 'No preference' },
            { label: 'Ok with smoking?', value: 'No' },
            { label: 'Ok with pets?', value: 'Yes' },
            { label: 'Meet & Greet first?', value: 'Yes, video call' },
          ]}
        />
      </SidePanel.Section>
      <SidePanel.Section>
        <QuoteCard>Lily loves live music, a good coffee in the sun, and Sunday lunch with her nonna.</QuoteCard>
      </SidePanel.Section>
    </SidePanel.Root>
  );
}

function Profile() {
  return (
    <AppShell nav={<ClientNav current="profile" />} panel={<ProfilePanel />} fab={<HelpButton />}>
      <div className="pg-page-head">
        <h1 className="pg-display">My Profile</h1>
        <Button variant="secondary" size="sm">
          <I.pencil size={14} /> Edit profile
        </Button>
      </div>

      <Callout
        size="lg"
        title="Your team knows you better."
        description="Jessica and Tom read your profile before each session. Keep it up to date when your routine or goals change."
        action={
          <ActionLink render={<a href={clientHref('clients')} />} nativeButton={false}>
            Share a note with your team
          </ActionLink>
        }
      />

      <section className="pg-section" aria-labelledby="about-title">
        <h2 id="about-title" className="pg-section-title">About</h2>
        <div className="pg-lead">
          <p>
            Hi, I’m Lily! I’m 24 and live in Surry Hills with my family. I use a wheelchair and need help with transfers, getting out and about, and a bit of help around the house.
          </p>
          <p>
            I’m studying graphic design part-time, and I’d love support getting to class and building my independence, like cooking for myself and getting around on public transport.
          </p>
          <p>
            Outside of study you’ll find me at a gig, sketching in a café, or at Sunday lunch with my nonna. I like people who are patient, have a good sense of humour and let me do things my way.
          </p>
        </div>
      </section>

      <section className="pg-section" aria-labelledby="support-title">
        <div className="pg-stack">
          <h2 id="support-title" className="pg-section-title">Support I need</h2>
          <p className="pg-note">Your team sees this before every session. Update it when your needs change.</p>
        </div>
        <div className="pg-group">
          <p className="pg-label">General support</p>
          <ChipGroup>
            <Chip icon={<I.wheelchair />}>Wheelchair support</Chip>
            <Chip icon={<I.house />}>Help around the house</Chip>
            <Chip icon={<I.community />}>Out in the community</Chip>
            <Chip icon={<I.meal />}>Cooking and grocery shopping</Chip>
          </ChipGroup>
        </div>
        <div className="pg-group">
          <p className="pg-label">Specialised support</p>
          <ChipGroup>
            <Chip icon={<I.brain />}>Manual handling (transfers)</Chip>
            <Chip icon={<I.meal />}>Mealtime management</Chip>
            <Chip icon={<I.warning />}>Epilepsy or seizures</Chip>
          </ChipGroup>
        </div>
      </section>

      <section className="pg-section" aria-labelledby="goals-title">
        <h2 id="goals-title" className="pg-section-title">My NDIS goals</h2>
        <div className="pg-tiles">
          <IconTile icon={<I.book />}>Study and work</IconTile>
          <IconTile icon={<I.heart />}>Health and wellbeing</IconTile>
          <IconTile icon={<I.smile />}>Building independence</IconTile>
        </div>
      </section>

      <section className="pg-section" aria-labelledby="values-title">
        <h2 id="values-title" className="pg-section-title">Personal values</h2>
        <ChipGroup>
          {['Kind', 'Honest', 'Patient', 'Fun', 'Reliable'].map((v) => (
            <Chip key={v}>{v}</Chip>
          ))}
        </ChipGroup>
      </section>

      <section className="pg-section" aria-labelledby="interests-title">
        <h2 id="interests-title" className="pg-section-title">Interests</h2>
        <ChipGroup>
          <Chip icon={<I.speech />}>Live music</Chip>
          <Chip icon={<I.heart />}>Graphic design</Chip>
          <Chip icon={<I.cat />}>Cats</Chip>
          <Chip icon={<I.meal />}>Cooking</Chip>
          <Chip icon={<I.flower />}>Being outdoors</Chip>
          <Chip icon={<I.book />}>Sketching</Chip>
        </ChipGroup>
      </section>

      <section className="pg-section" aria-labelledby="team-title">
        <div className="pg-stack">
          <h2 id="team-title" className="pg-section-title">My support team</h2>
          <p className="pg-note">The Hireup workers who support you regularly.</p>
        </div>
        <ListGroup>
          {TEAM.map((t) => (
            <ListRow
              key={t.id}
              leading={<Avatar src={`${CIMG}${t.id}.png`} fallback={t.initials} alt="" size="lg" shape="arch" />}
              tag={t.pending ? <Tag>Pending</Tag> : undefined}
              title={t.name}
              description={t.when}
              action={
                <ActionLink render={<a href={clientHref('messages')} />} nativeButton={false}>
                  Message
                </ActionLink>
              }
            />
          ))}
        </ListGroup>
      </section>

      <section className="pg-section" aria-labelledby="spotify-title">
        <h2 id="spotify-title" className="pg-section-title">Spotify</h2>
        <ChipGroup>
          {ARTISTS.map((a) => (
            <Chip key={a} avatar={<span className="pg-artist">{initialsOf(a)}</span>}>
              {a}
            </Chip>
          ))}
        </ChipGroup>
      </section>
    </AppShell>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <PanelProvider>
        <Profile />
      </PanelProvider>
    </ToastProvider>
  </StrictMode>,
);
