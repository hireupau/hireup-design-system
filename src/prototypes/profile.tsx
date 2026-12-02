/*
 * Prototype: My Profile (Figma: My profile-85% complete). The right panel is
 * a SidePanel that always shows, with no close button.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ActionLink,
  AppShell,
  Button,
  Callout,
  Chip,
  ChipGroup,
  IconList,
  IconTile,
  KeyValueList,
  ProfileHeader,
  ProgressBar,
  QuoteCard,
  SidePanel,
  Tag,
  TestimonialCard,
  ToastProvider,
  VideoCard,
} from '../index';
import { HelpButton, PanelHost, PanelProvider, usePanel } from './panels';
import { I, Nav, PEOPLE } from './shared';
import './pages.css';

const ARTISTS = ['Michael Jackson', 'Harry Styles', 'Queen', 'Ariana Grande', 'ABBA', 'Fleetwood Mac'];
const initialsOf = (name: string) =>
  name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2);

function ProfilePanel() {
  const { open } = usePanel();
  return (
    <SidePanel.Root label="Profile summary">
      <SidePanel.Section>
        <ProfileHeader
          variant="profile"
          photo={`${PEOPLE}jessica.png`}
          initials="JH"
          title="Jessica H"
          verified
          subtitle="Disability Support Worker"
          meta={['381 Hireup bookings since November 2026']}
          tags={
            <>
              <Tag tone="muted">7 clients</Tag>
              <Tag>Open to work</Tag>
            </>
          }
        />
      </SidePanel.Section>
      <SidePanel.Section title="Personal details">
        <IconList
          tone="strong"
          items={[
            { icon: <I.person />, label: 'Female' },
            { icon: <I.cake />, label: '35 years old' },
            { icon: <I.speech />, label: 'English & Auslan' },
            { icon: <I.pin />, label: 'Inner West (within 10km)' },
            { icon: <I.checkCircle />, label: '4 years experience' },
          ]}
        />
      </SidePanel.Section>
      <SidePanel.Section title="What to do next">
        <IconList items={[{ icon: <I.circle />, label: 'Add 5 or more interests so clients can get to know you better.' }]} />
        <ActionLink onClick={() => open({ type: 'interests' })}>Add interests</ActionLink>
      </SidePanel.Section>
      <SidePanel.Section title="Availability" meta="Updated 14 December 2026">
        <KeyValueList
          items={[
            { label: 'Monday', value: '9:00am - 5:00pm' },
            { label: 'Tuesday', value: '1:00pm - 5:00pm' },
            { label: 'Wednesday', value: '9:00am - 5:00pm' },
            { label: 'Thursday', value: '9:00am - 5:00pm' },
            { label: 'Friday', value: 'N/A' },
            { label: 'Saturday', value: 'N/A' },
            { label: 'Sunday', value: 'N/A' },
          ]}
        />
        <ActionLink onClick={() => open({ type: 'availability' })}>Update availability</ActionLink>
      </SidePanel.Section>
      <SidePanel.Section title="Verified documents" meta="Updated 14 December 2026">
        <IconList
          tone="strong"
          items={['NDIS Worker Screening Check', 'National police check', 'First Aid and CPR', 'Working with Children Check', 'Driver’s licence'].map((label) => ({ icon: <I.shield />, label }))}
        />
      </SidePanel.Section>
      <SidePanel.Section title="Qualifications" meta="Updated 14 December 2026">
        <IconList
          tone="strong"
          items={['Bachelor of Social Science (Ageing and Disability)', 'Certificate IV in Mental Health', 'Certificate IV in Disability Support', 'Diploma of Allied Health Assistance'].map((label) => ({ icon: <I.certificate />, label }))}
        />
      </SidePanel.Section>
      <SidePanel.Section title="Other preferences">
        <KeyValueList
          variant="strong"
          items={[
            { label: 'Ok with smoking?', value: 'No' },
            { label: 'Ok with pets?', value: 'Yes' },
          ]}
        />
      </SidePanel.Section>
      <SidePanel.Section>
        <QuoteCard>Jessica loves gardening and her cat, Pickles. Her go-to karaoke song is Don’t Stop Me Now.</QuoteCard>
      </SidePanel.Section>
    </SidePanel.Root>
  );
}

function Profile() {
  const { open } = usePanel();
  return (
    <AppShell nav={<Nav current="profile" />} panel={<PanelHost fallback={<ProfilePanel />} />} fab={<HelpButton />}>
      <div className="pg-page-head">
        <h1 className="pg-display">My Profile</h1>
        <Button variant="secondary" size="sm" onClick={() => open({ type: 'editProfile' })}>
          <I.pencil size={14} /> Edit profile
        </Button>
      </div>

      <Callout size="lg" title="Your profile is 85% complete" description="Add 5 or more interests so clients can get to know you." action={<ActionLink onClick={() => open({ type: 'interests' })}>Add interests</ActionLink>}>
        <ProgressBar size="sm" showValue={false} value={85} label="Profile complete" />
      </Callout>

      <section className="pg-section" aria-labelledby="about-title">
        <h2 id="about-title" className="pg-section-title">About</h2>
        <div className="pg-lead">
          <p>
            Hi, I’m Jessica! I’ve been a support worker for 4 years, mostly with adults with cerebral palsy and other physical disabilities. I have a Bachelor of Social Science (Ageing and Disability) and a Cert IV in Disability Support, and I speak English and Auslan.
            I’m experienced with personal care, mealtime management and epilepsy support.
          </p>
          <p>
            I’m big on letting people do things their way. I’m there to help, not take over. I love supporting people with their goals, whether that’s starting a course, getting stronger or simply getting out into the community more. I’m calm, patient and organised, and I’m
            always up for a laugh.
          </p>
          <p>
            Outside of work, you’ll find me in the garden, hanging out with my cat Pickles, or belting out “Don’t Stop Me Now” at karaoke. I live in the Inner West and I’m happy to get out and about, whether that’s a trip to the shops, a coffee or a movie.
          </p>
        </div>
      </section>

      <section className="pg-section" aria-labelledby="video-title">
        <h2 id="video-title" className="pg-section-title">
          Video intro <span className="pg-optional">*Optional</span>
        </h2>
        <VideoCard poster={`${PEOPLE}jessica-video.png`} label="Jessica's video intro" caption="Hi, I’m Jessica. I’ve been a support worker..." />
      </section>

      <section className="pg-section" aria-labelledby="support-title">
        <div className="pg-stack">
          <h2 id="support-title" className="pg-section-title">Support offered</h2>
          <p className="pg-note">Pre-filled from your sign-up answers. Keep this up to date so clients know what you can help with.</p>
        </div>
        <div className="pg-group">
          <p className="pg-label">General support</p>
          <ChipGroup>
            <Chip icon={<I.wheelchair />}>Wheelchair support</Chip>
            <Chip icon={<I.bath />}>Personal care and hygiene</Chip>
            <Chip icon={<I.house />}>Help around the house</Chip>
            <Chip icon={<I.community />}>Out in the community</Chip>
            <Chip icon={<I.warning />}>Diabetes management</Chip>
            <Chip icon={<I.brain />}>Mental health support</Chip>
          </ChipGroup>
        </div>
        <div className="pg-group">
          <p className="pg-label">Specialised support</p>
          <ChipGroup>
            <Chip icon={<I.warning />}>Allergies</Chip>
            <Chip icon={<I.warning />}>Bowel care</Chip>
            <Chip icon={<I.warning />}>Epilepsy or seizures</Chip>
            <Chip icon={<I.community />}>Behaviour management</Chip>
            <Chip icon={<I.meal />}>Mealtime management</Chip>
          </ChipGroup>
        </div>
      </section>

      <section className="pg-section" aria-labelledby="goals-title">
        <h2 id="goals-title" className="pg-section-title">Goals I can support</h2>
        <div className="pg-tiles">
          <IconTile icon={<I.book />}>Study and work</IconTile>
          <IconTile icon={<I.heart />}>Health and wellbeing</IconTile>
          <IconTile icon={<I.smile />}>Building independence</IconTile>
        </div>
      </section>

      <section className="pg-section" aria-labelledby="values-title">
        <h2 id="values-title" className="pg-section-title">Personal values</h2>
        <ChipGroup>
          {['Patient', 'Empathetic', 'Easy-going', 'Organised', 'Reliable'].map((v) => (
            <Chip key={v}>{v}</Chip>
          ))}
        </ChipGroup>
      </section>

      <section className="pg-section" aria-labelledby="interests-title">
        <h2 id="interests-title" className="pg-section-title">Interests</h2>
        <ChipGroup>
          <Chip icon={<I.flower />}>Gardening</Chip>
          <Chip icon={<I.cat />}>Cats</Chip>
        </ChipGroup>
        <div className="pg-hint">
          <strong>You’re off to a good start.</strong>
          Add 5 or more interests to give clients a fuller picture of you.
          <ActionLink onClick={() => open({ type: 'interests' })}>Add interests</ActionLink>
        </div>
      </section>

      <section className="pg-section" aria-labelledby="feedback-title">
        <h2 id="feedback-title" className="pg-section-title">Community feedback</h2>
        <div className="pg-stack">
          <TestimonialCard photo={`${PEOPLE}james.png`} initials="JO" quote="Jessica is friendly and I enjoy our sessions together." author="James O, 19 January 2023" />
          <TestimonialCard photo={`${PEOPLE}leila-feedback.png`} initials="LL" quote="She’s great!" author="Leila L, 23 Aug 2022" />
        </div>
        <div className="pg-group" style={{ marginTop: 'var(--space-6)' }}>
          <p className="pg-label">Top compliments</p>
          <ChipGroup>
            <Chip icon={<I.person />} count={8}>Good communicator</Chip>
            <Chip icon={<I.person />} count={2}>Punctual</Chip>
            <Chip icon={<I.person />} count={3}>Safe Driver</Chip>
            <Chip icon={<I.person />} count={1}>Proactive</Chip>
            <Chip icon={<I.person />} count={1}>Follows instructions</Chip>
          </ChipGroup>
        </div>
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
      <PanelProvider initial={new URLSearchParams(location.search).get('panel') ? { type: new URLSearchParams(location.search).get('panel')! } : null}>
        <Profile />
      </PanelProvider>
    </ToastProvider>
  </StrictMode>,
);
