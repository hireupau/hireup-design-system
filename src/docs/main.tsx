/* Interactive docs: every component, live, with a theme switch. */
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Accordion,
  Avatar,
  Button,
  Checkbox,
  Dialog,
  Field,
  Input,
  Menu,
  Popover,
  Radio,
  RadioGroup,
  Select,
  Switch,
  Tabs,
  ToastProvider,
  Tooltip,
  TooltipProvider,
  useToast,
} from '../index';
import config from '../../design-system.config.json';
import './sheet.css';

function Section({ title, column, children }: { title: string; column?: boolean; children: React.ReactNode }) {
  return (
    <section className="docs-section">
      <h2>{title}</h2>
      <div className={column ? 'docs-demo docs-demo-col' : 'docs-demo'}>{children}</div>
    </section>
  );
}

function ToastDemo() {
  const toast = useToast();
  return (
    <>
      <Button onClick={() => toast.add({ title: 'Saved', description: 'Your changes are live.', type: 'success' })}>
        Success toast
      </Button>
      <Button onClick={() => toast.add({ title: 'Upload failed', description: 'Check your connection.', type: 'error' })}>
        Error toast
      </Button>
    </>
  );
}

document.title = config.name;

function Docs() {
  const [dark, setDark] = useState(false);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';

  return (
    <main className="docs">
      <header className="docs-header">
        <div>
          <h1>{config.name}</h1>
          <p>
            Styled Base UI components. <a href="/theme.html?edit">Edit the theme →</a> · <a href="/sticker-sheet.html">Sticker sheet →</a>
          </p>
        </div>
        <Switch checked={dark} onCheckedChange={setDark}>
          Dark mode
        </Switch>
      </header>

      <Section title="Button">
        <Button variant="primary">Primary</Button>
        <Button>Secondary</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="danger">Danger</Button>
        <Button disabled>Disabled</Button>
      </Section>

      <Section title="Field + Input" column>
        <Field.Root>
          <Field.Label>Email</Field.Label>
          <Input type="email" required placeholder="you@example.com" />
          <Field.Description>Type something invalid and tab away.</Field.Description>
          <Field.Error />
        </Field.Root>
      </Section>

      <Section title="Checkbox, Radio, Switch">
        <Checkbox defaultChecked>Email me updates</Checkbox>
        <RadioGroup defaultValue="monthly">
          <Radio value="monthly">Monthly</Radio>
          <Radio value="yearly">Yearly</Radio>
        </RadioGroup>
        <Switch defaultChecked>Notifications</Switch>
      </Section>

      <Section title="Select">
        <Select
          label="Fruit"
          placeholder="Choose fruit"
          items={[
            { label: 'Apple', value: 'apple' },
            { label: 'Banana', value: 'banana' },
            { label: 'Cherry', value: 'cherry' },
          ]}
        />
      </Section>

      <Section title="Dialog, Popover, Menu, Tooltip">
        <Dialog.Root>
          <Dialog.Trigger render={<Button />}>Open dialog</Dialog.Trigger>
          <Dialog.Content>
            <Dialog.Title>Delete project?</Dialog.Title>
            <Dialog.Description>This removes the project for everyone.</Dialog.Description>
            <Dialog.Footer>
              <Dialog.Close render={<Button />}>Cancel</Dialog.Close>
              <Dialog.Close render={<Button variant="danger" />}>Delete</Dialog.Close>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Root>

        <Popover.Root>
          <Popover.Trigger render={<Button />}>Popover</Popover.Trigger>
          <Popover.Content>
            <Popover.Title>Notifications</Popover.Title>
            <Popover.Description>You are all caught up.</Popover.Description>
          </Popover.Content>
        </Popover.Root>

        <Menu.Root>
          <Menu.Trigger render={<Button />}>Menu</Menu.Trigger>
          <Menu.Content>
            <Menu.Item>Rename</Menu.Item>
            <Menu.Item>Duplicate</Menu.Item>
            <Menu.Separator />
            <Menu.Item>Delete</Menu.Item>
          </Menu.Content>
        </Menu.Root>

        <Tooltip content="Copy to clipboard">
          <Button variant="ghost">Hover me</Button>
        </Tooltip>
      </Section>

      <Section title="Tabs" column>
        <Tabs.Root defaultValue="overview">
          <Tabs.List>
            <Tabs.Tab value="overview">Overview</Tabs.Tab>
            <Tabs.Tab value="activity">Activity</Tabs.Tab>
            <Tabs.Tab value="settings">Settings</Tabs.Tab>
          </Tabs.List>
          <Tabs.Panel value="overview">Overview content.</Tabs.Panel>
          <Tabs.Panel value="activity">Activity content.</Tabs.Panel>
          <Tabs.Panel value="settings">Settings content.</Tabs.Panel>
        </Tabs.Root>
      </Section>

      <Section title="Accordion" column>
        <Accordion.Root>
          <Accordion.Item value="a">
            <Accordion.Trigger>What is included?</Accordion.Trigger>
            <Accordion.Panel>Everything in the starter plan, plus priority support.</Accordion.Panel>
          </Accordion.Item>
          <Accordion.Item value="b">
            <Accordion.Trigger>Can I cancel any time?</Accordion.Trigger>
            <Accordion.Panel>Yes, from the billing page.</Accordion.Panel>
          </Accordion.Item>
        </Accordion.Root>
      </Section>

      <Section title="Toast">
        <ToastDemo />
      </Section>

      <Section title="Avatar">
        <Avatar fallback="AB" size="sm" />
        <Avatar fallback="CD" />
        <Avatar fallback="EF" size="lg" />
      </Section>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <TooltipProvider>
      <ToastProvider>
        <Docs />
      </ToastProvider>
    </TooltipProvider>
  </StrictMode>,
);
