/*
 * Prototype: My profile – incomplete (Figma: Worker Flow → My profile - incomplete).
 * Day 0 version of My Profile: pre-filled from onboarding, with empty states
 * that tell the worker what to add and why.
 */
import { StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { ActionLink, AppShell, Button, Callout, Chip, ChipGroup, IconList, KeyValueList, ProgressBar, SidePanel, Tag, ToastProvider, EmptyState, Checklist } from '../index';
import { HelpButton, PanelHost, PanelProvider, usePanel } from './panels';
import { Day0Nav, I } from './shared';
import './pages.css';

const IMG = '/prototypes/day0/';

function Empty({ id, title, optional, lead, children, action }: { id: string; title: string; optional?: boolean; lead: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <section className="pg-section" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="pg-section-title">
        {title}
        {optional && <span className="pg-optional"> Optional</span>}
      </h2>
      <EmptyState title={lead} description={children} action={action} />
    </section>
  );
}

const TODO = [
  'Add your profile photo',
  'Add personal details (gender, age, languages, experience)',
  'Write a short bio',
  'Upload verified documents',
  'Add qualifications',
  'Add 3-5 personal values',
  'Add 5 or more interests',
  'Add your preferences (e.g. smokers, pets, Meet & Greet)',
  'Add Spotify (optional)',
];

function NewProfilePanel() {
  const { open } = usePanel();
  return (
    <SidePanel.Root label="Profile summary">
      <SidePanel.Section>
        <button type="button" className="pn-photo ds-focus-ring" onClick={() => open({ type: 'editProfile' })}>
          <span className="pn-photo-icon">
            <I.smile size={28} />
          </span>
          <span>Upload a photo or create an avatar</span>
        </button>
        <div className="pn-who">
          <h2 className="pn-name">Jessica H.</h2>
          <p className="pg-label">New to Hireup · Joined November 2026</p>
          <div className="pn-tags">
            <Tag tone="muted">No clients yet</Tag>
            <Tag>Open to work</Tag>
          </div>
        </div>
      </SidePanel.Section>
      <SidePanel.Section title="Personal details">
        <p className="pg-label">Based on what you told us when you signed up. Keep these up to date so clients can find a good fit.</p>
        <IconList
          tone="strong"
          items={[
            { icon: <I.person />, label: 'Female' },
            { icon: <I.cake />, label: '35 years old' },
            { icon: <I.speech />, label: 'English' },
            { icon: <I.pin />, label: 'Inner West (within 10km)' },
            { icon: <I.checkCircle />, label: 'Joined 1 day ago' },
          ]}
        />
        <ActionLink onClick={() => open({ type: 'editProfile' })}>Update personal details</ActionLink>
      </SidePanel.Section>
      <SidePanel.Section title="What to do next">
        <Checklist items={TODO.map((t, i) => ({ label: t, done: i === 1 }))} />
        <ActionLink onClick={() => open({ type: 'editProfile' })}>Update profile</ActionLink>
      </SidePanel.Section>
      <SidePanel.Section title="Availability">
        <p className="pg-label">Update your availability with exact hours.</p>
        <KeyValueList items={['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((d, i) => ({ label: d, value: i < 5 ? 'Morning & afternoon' : 'N/A' }))} />
        <ActionLink onClick={() => open({ type: 'availability' })}>Update availability</ActionLink>
      </SidePanel.Section>
      <SidePanel.Section title="Verified documents">
        <p className="pg-label">You won’t appear in searches or be able to connect with clients until all documents are approved.</p>
        <Checklist items={['NDIS Orientation', 'NDIS Worker Screening Check', 'Working with Children Check', 'First aid', 'CPR', 'Driver’s licence'].map((d, i) => ({ label: d, done: i === 0 }))} />
        <ActionLink>Upload documents</ActionLink>
      </SidePanel.Section>
      <SidePanel.Section title="Qualifications">
        <p className="pg-label">Pre-filled from your sign-up answers. Upload qualifications to verify experience.</p>
        <IconList tone="strong" items={['Cert III in Individual Support', 'Cert IV in Disability'].map((label) => ({ icon: <I.certificate />, label }))} />
        <ActionLink>Upload qualifications</ActionLink>
      </SidePanel.Section>
      <SidePanel.Section title="Other preferences">
        <p className="pg-label">Share what you’re comfortable with so clients can find the right fit from the start.</p>
        <ActionLink onClick={() => open({ type: 'editProfile' })}>Set your preferences</ActionLink>
      </SidePanel.Section>
    </SidePanel.Root>
  );
}

function ProfileNew() {
  const { open } = usePanel();
  const edit = () => open({ type: 'editProfile' });
  return (
    <AppShell nav={<Day0Nav current="profile" />} panel={<PanelHost fallback={<NewProfilePanel />} />} fab={<HelpButton />}>
      <div className="pg-page-head">
        <h1 className="pg-display">My Profile</h1>
        <Button variant="secondary" size="sm" onClick={edit}>
          <I.pencil size={14} /> Edit profile
        </Button>
      </div>

      <Callout size="lg" title="Your profile is 15% complete" description="Add a photo, a short bio and your interests so clients can get to know you." action={<ActionLink onClick={edit}>Complete profile</ActionLink>}>
        <ProgressBar size="sm" showValue={false} value={15} label="Profile complete" />
      </Callout>

      <Empty id="about" title="About" lead="Help clients get to know you before they reach out." action={<ActionLink onClick={edit}>Write your bio</ActionLink>}>
        Share a bit about who you are, what support you can offer and what you enjoy.
      </Empty>

      <section className="pg-section" aria-labelledby="video-title">
        <h2 id="video-title" className="pg-section-title">
          Video intro <span className="pg-optional">Optional</span>
        </h2>
        <p className="pg-label">Clients say a video helps them get a sense of your personality and whether you’d be a good fit.</p>
        <button type="button" className="pn-video ds-focus-ring" onClick={edit}>
          <span className="pn-video-icon">
            <I.play size={22} />
          </span>
          Upload a video intro (optional)
        </button>
      </section>

      <section className="pg-section" aria-labelledby="support-title">
        <h2 id="support-title" className="pg-section-title">
          Support offered
        </h2>
        <ChipGroup>
          <Chip icon={<I.wheelchair />}>Wheelchair support</Chip>
          <Chip icon={<I.bath />}>Personal care and hygiene</Chip>
          <Chip icon={<I.house />}>Help around the house</Chip>
          <Chip icon={<I.community />}>Out in the community</Chip>
        </ChipGroup>
      </section>

      <Empty id="goals" title="Goals I can support" lead="Potential clients may want to know which of their NDIS goals you can support." action={<ActionLink onClick={edit}>Add goals</ActionLink>}>
        Fill out this section so they can see how you’ll be able to support their goals.
      </Empty>

      <section className="pn-promo">
        <img src={`${IMG}profile-promo.png`} alt="" />
        <div>
          <h2 className="pn-promo-title">Help clients get to know you</h2>
          <p>Workers who complete these sections are 20% more likely to hear from new clients.</p>
        </div>
      </section>

      <Empty id="values" title="Personal values" lead="What matters to you in your work?" action={<ActionLink onClick={edit}>Add values</ActionLink>}>
        Choose 3–5 values that best describe how you support people.
      </Empty>
      <Empty id="interests" title="Interests" lead="What do you enjoy outside of work?" action={<ActionLink onClick={() => open({ type: 'interests' })}>Add interests</ActionLink>}>
        Add 5 or more interests so clients can get to know you.
      </Empty>
      <Empty id="prefs" title="Other preferences" lead="Set your preferences." action={<ActionLink onClick={edit}>Set your preferences</ActionLink>}>
        Share what you’re comfortable with so clients can find the right fit from the start.
      </Empty>
      <Empty id="spotify" title="Spotify" optional lead="Music is a great conversation starter." action={<ActionLink>Connect Spotify</ActionLink>}>
        Connect Spotify to show your top 6 artists on your public profile.
      </Empty>
    </AppShell>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <PanelProvider>
        <ProfileNew />
      </PanelProvider>
    </ToastProvider>
  </StrictMode>,
);
