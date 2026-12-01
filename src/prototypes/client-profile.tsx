/*
 * Prototype: client My Profile (Figma: Client flow → My profile).
 * Same layout as the worker's Day 0 profile: pre-filled from onboarding,
 * with prompts for what's left. The side panel is what workers see first.
 */
import { StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { ActionLink, AppShell, Button, Callout, Chip, ChipGroup, IconList, KeyValueList, ProgressBar, SidePanel, Tag, ToastProvider, Checklist } from '../index';
import { HelpButton, PanelHost, PanelProvider, usePanel } from './panels';
import { ClientNav, I } from './shared';
import './pages.css';

function Section({ id, title, optional, lead, children }: { id: string; title: string; optional?: boolean; lead?: string; children: ReactNode }) {
  return (
    <section className="pg-section" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="pg-section-title">
        {title}
        {optional && <span className="pg-optional"> Optional</span>}
      </h2>
      {lead && <p className="pg-label">{lead}</p>}
      {children}
    </section>
  );
}

const TODO: [string, boolean][] = [
  ['Add your support needs', true],
  ['Add your worker preferences', true],
  ['Add when and where you need support', true],
  ['Add a profile photo', false],
  ['Write a short bio', true],
  ['Add 3-5 personal values', true],
  ['Add 5 or more interests', false],
  ['Add Spotify (optional)', false],
];

function ClientPanel() {
  const { open } = usePanel();
  const edit = () => open({ type: 'editProfile' });
  return (
    <SidePanel.Root label="Profile summary">
      <SidePanel.Section>
        <button type="button" className="pn-photo ds-focus-ring" onClick={edit}>
          <span className="pn-photo-icon">
            <I.smile size={28} />
          </span>
          <span>Upload a photo or create an avatar</span>
        </button>
        <div className="pn-who">
          <h2 className="pn-name">Lily</h2>
          <p className="pg-label">Managed by a family member · Joined November 2026</p>
          <div className="pn-tags">
            <Tag tone="muted">New to Hireup</Tag>
            <Tag>Looking for support</Tag>
          </div>
        </div>
      </SidePanel.Section>
      <SidePanel.Section title="Personal details">
        <p className="pg-label">Only your first name and suburb are shown to workers until you book.</p>
        <IconList
          tone="strong"
          items={[
            { icon: <I.person />, label: 'Female' },
            { icon: <I.cake />, label: '24 years old' },
            { icon: <I.speech />, label: 'English & Italian' },
            { icon: <I.pin />, label: 'Surry Hills' },
          ]}
        />
        <ActionLink onClick={edit}>Update personal details</ActionLink>
      </SidePanel.Section>
      <SidePanel.Section title="What to do next">
        <Callout title="Your profile is 82% complete" description="Add a photo and a few interests to help workers get to know you.">
          <ProgressBar size="sm" showValue={false} value={82} label="Profile complete" />
        </Callout>
        <Checklist items={TODO.map(([t, done]) => ({ label: t, done }))} />
        <ActionLink onClick={edit}>Update profile</ActionLink>
      </SidePanel.Section>
      <SidePanel.Section title="Availability">
        <p className="pg-label">When you typically need support.</p>
        <KeyValueList items={['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((d, i) => ({ label: d, value: i >= 1 && i <= 3 ? 'Morning & afternoon' : 'N/A' }))} />
        <ActionLink onClick={() => open({ type: 'availability' })}>Update availability</ActionLink>
      </SidePanel.Section>
      <SidePanel.Section title="Other preferences">
        <KeyValueList
          items={[
            { label: 'Worker gender', value: 'No preference' },
            { label: 'Smoking', value: 'Non-smoker' },
            { label: 'Pets', value: 'No preference' },
            { label: 'Meet & Greet', value: 'Video call first' },
          ]}
        />
        <ActionLink onClick={edit}>Update preferences</ActionLink>
      </SidePanel.Section>
      <SidePanel.Section>
        <p className="cp-quote">“I love live music, a good coffee in the sun, and catching up with my nonna on Sundays.”</p>
      </SidePanel.Section>
    </SidePanel.Root>
  );
}

function ClientProfile() {
  const { open } = usePanel();
  const edit = () => open({ type: 'editProfile' });
  return (
    <AppShell nav={<ClientNav current="profile" />} panel={<PanelHost fallback={<ClientPanel />} />} fab={<HelpButton />}>
      <div className="pg-page-head">
        <h1 className="pg-display">My Profile</h1>
        <Button variant="secondary" size="sm" onClick={edit}>
          <I.pencil size={14} /> Edit profile
        </Button>
      </div>

      <Callout size="lg" title="You’re in control." description="Workers only see what you choose to share. Your full name, address and NDIS details stay private until you book." action={<ActionLink onClick={edit}>Review what’s shared</ActionLink>} />

      <Section id="about" title="About">
        <p className="cpr-about">
          Hi, I’m Lily! I’m 24 and live in Surry Hills with my family. I use a wheelchair and need help with transfers, getting out and about, and a bit of help around the house. I’m studying graphic design part-time and I’d love support getting to class and building my independence.
        </p>
        <ActionLink onClick={edit}>Edit bio</ActionLink>
      </Section>

      <Section id="video" title="Video intro" optional lead="A short video helps workers get a sense of who you are.">
        <button type="button" className="pn-video ds-focus-ring" onClick={edit}>
          <span className="pn-video-icon">
            <I.play size={22} />
          </span>
          Upload a video intro (optional)
        </button>
      </Section>

      <Section id="support" title="Support needed">
        <ChipGroup>
          <Chip icon={<I.house />}>Help around the house</Chip>
          <Chip icon={<I.community />}>Out and about</Chip>
          <Chip icon={<I.wheelchair />}>Wheelchair</Chip>
          <Chip icon={<I.brain />}>Manual handling (lifting, hoisting, transfers)</Chip>
          <Chip icon={<I.meal />}>Mealtime management</Chip>
        </ChipGroup>
      </Section>

      <Section id="goals" title="NDIS goals" lead="Workers who can help with your goals are shown first.">
        <div className="cp-goals">
          <div data-match>
            <I.book size={24} />
            <p>Study and work</p>
          </div>
          <div data-match>
            <I.heart size={24} />
            <p>Health and wellbeing</p>
          </div>
          <div data-match>
            <I.smile size={24} />
            <p>Building independence</p>
          </div>
        </div>
      </Section>

      <Section id="values" title="Personal values">
        <ChipGroup>
          {['Kind', 'Honest', 'Patient', 'Fun', 'Reliable'].map((v) => (
            <Chip key={v}>{v}</Chip>
          ))}
        </ChipGroup>
      </Section>

      <Section id="interests" title="Interests" lead="Add a few more so we can match you with workers who share them.">
        <ChipGroup>
          <Chip icon={<I.speech />}>Live music</Chip>
          <Chip icon={<I.heart />}>Graphic design</Chip>
          <Chip icon={<I.cat />}>Cats</Chip>
        </ChipGroup>
        <ActionLink onClick={() => open({ type: 'interests' })}>Add interests</ActionLink>
      </Section>

      <Section id="spotify" title="Spotify" optional lead="Music is a great conversation starter. Connect Spotify to show your top 6 artists.">
        <ActionLink>Connect Spotify</ActionLink>
      </Section>
    </AppShell>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <PanelProvider>
        <ClientProfile />
      </PanelProvider>
    </ToastProvider>
  </StrictMode>,
);
