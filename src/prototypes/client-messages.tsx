/*
 * Prototype: client Messages, in life after connection. The same three-column
 * inbox as the worker's Messages (conversations, thread, details), written from
 * Lily's side: her support team, their bookings and Hireup.
 */
import { StrictMode, useEffect, useRef, useState, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { ActionLink, AppShell, Avatar, Button, PillToggleGroup, ToastProvider, type TagTone } from '../index';
import { CBOOKINGS, ClientPanelHost, ClientPanelProvider, useClientPanel, type ClientPanelSpec } from './client-panels';
import { BrandMark, ClientNav, I } from './shared';
import './pages.css';

/* ── Data ────────────────────────────────────────────────────────────── */

type Item =
  | { kind: 'day'; text: string }
  | { kind: 'msg'; me?: boolean; text: string; time: string }
  | { kind: 'card'; panel: ClientPanelSpec; eyebrow: string; tone: TagTone; title: string; meta: string; action: string }
  | { kind: 'note'; text: string };

interface Conversation {
  id: string;
  name: string;
  initials: string;
  photo?: string;
  brand?: boolean;
  time: string;
  unread?: boolean;
  status: { tone: 'success' | 'warning' | 'accent' | 'muted'; text: string };
  panel?: ClientPanelSpec;
  thread: Item[];
}

const booking = (id: string, eyebrow: string, tone: TagTone = 'success', action = 'See booking'): Item => {
  const b = CBOOKINGS[id];
  return { kind: 'card', panel: { type: 'booking', id }, eyebrow, tone, title: b.title, meta: `${b.when} · ${b.where}`, action };
};

const CONVERSATIONS: Conversation[] = [
  {
    id: 'jessica',
    name: 'Jessica M',
    initials: 'JM',
    photo: CBOOKINGS['jessica-tue'].photo,
    time: '9:12am',
    unread: true,
    status: { tone: 'success', text: 'Confirmed · Today 10am – 12pm · Redfern' },
    panel: { type: 'booking', id: 'jessica-tue' },
    thread: [
      { kind: 'day', text: 'Monday 23 November' },
      booking('jessica-tue', 'Booking confirmed'),
      { kind: 'msg', me: true, text: 'Hi Jess, can we start 15 minutes later this week? I have a phone appointment at 9:45.', time: '6:12pm' },
      { kind: 'msg', text: 'No problem at all, Lily. I’ll be there at 10:15.', time: '6:20pm' },
      { kind: 'day', text: 'Today' },
      { kind: 'msg', me: true, text: 'Morning! Can we go to the park instead of the cafés today? It’s meant to be sunny.', time: '9:05am' },
      { kind: 'msg', text: 'Love that idea. I’ll bring the picnic rug 🙂', time: '9:12am' },
    ],
  },
  {
    id: 'liam',
    name: 'Liam W',
    initials: 'LW',
    photo: CBOOKINGS['liam-lunch'].photo,
    time: '8:40am',
    unread: true,
    status: { tone: 'warning', text: 'Waiting to accept · Wed 12pm – 3pm' },
    panel: { type: 'booking', id: 'liam-lunch' },
    thread: [
      { kind: 'day', text: 'Yesterday' },
      { kind: 'msg', me: true, text: 'Hi Liam! Would you be free for lunch at home on Wednesday? I’d love some help cooking and a hand around the house.', time: '4:02pm' },
      booking('liam-lunch', 'Waiting for Liam', 'neutral'),
      { kind: 'day', text: 'Today' },
      { kind: 'msg', text: 'Hi Lily, thanks for thinking of me! I’m checking my week and will confirm by tonight.', time: '8:40am' },
      { kind: 'note', text: 'Hireup will remind Liam to accept tomorrow morning.' },
    ],
  },
  {
    id: 'tom',
    name: 'Tom G',
    initials: 'TG',
    photo: CBOOKINGS['tom-wed'].photo,
    time: 'Yesterday',
    status: { tone: 'success', text: 'Confirmed · Wed 9am – 11:30am · Marrickville' },
    panel: { type: 'booking', id: 'tom-wed' },
    thread: [
      { kind: 'day', text: 'Monday 23 November' },
      booking('tom-wed', 'Booking confirmed'),
      { kind: 'msg', text: 'I’ll be out the front at 8:50 on Wednesday. Don’t forget your appointment letter.', time: '6:10pm' },
      { kind: 'msg', me: true, text: 'Thanks Tom, I’ll have it ready.', time: '6:14pm' },
    ],
  },
  {
    id: 'john',
    name: 'John B',
    initials: 'JB',
    photo: CBOOKINGS['john-mg'].photo,
    time: 'Sun',
    status: { tone: 'accent', text: 'Meet & Greet · Thu 2pm · Online' },
    panel: { type: 'booking', id: 'john-mg' },
    thread: [
      { kind: 'day', text: 'Sunday 22 November' },
      { kind: 'msg', text: 'Hi Lily, I’d love to meet you. Does Thursday at 2pm work for a quick video call?', time: '10:48am' },
      { kind: 'msg', me: true, text: 'Thursday works, see you then!', time: '10:55am' },
      booking('john-mg', 'Meet & Greet booked', 'accent'),
    ],
  },
  {
    id: 'hireup',
    name: 'Hireup',
    initials: 'HU',
    brand: true,
    time: 'Fri',
    status: { tone: 'muted', text: 'Support team' },
    thread: [
      { kind: 'day', text: 'Friday 20 November' },
      { kind: 'msg', text: 'Hi Lily, Tess B. can’t make next Tuesday’s 2 – 4pm session. We’ve found a few workers who could cover it. Find a replacement from your dashboard.', time: '3:30pm' },
    ],
  },
];

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'unread', label: 'Unread' },
  { value: 'pending', label: 'Pending' },
];

/* ── Pieces ──────────────────────────────────────────────────────────── */

function ConversationAvatar({ c, size = 'md' }: { c: Conversation; size?: 'sm' | 'md' | 'lg' }) {
  if (c.brand)
    return (
      <Avatar fallback={<BrandMark size={size === 'sm' ? 16 : 22} />} alt="Hireup" size={size} tone="neutral" />
    );
  return <Avatar src={c.photo} fallback={c.initials} alt="" size={size} shape="arch" />;
}

function ConversationList({ items, selected, onSelect }: { items: Conversation[]; selected: string; onSelect: (c: Conversation) => void }) {
  const [filter, setFilter] = useState('all');
  const shown = items.filter((c) => (filter === 'unread' ? c.unread : filter === 'pending' ? c.status.tone === 'warning' : true));
  return (
    <section className="pg-msg-list" aria-label="Conversations">
      <header className="pg-msg-list-head">
        <h1 className="pg-msg-heading">Messages</h1>
        <Button variant="ghost" iconOnly aria-label="Search messages">
          <I.search size={18} />
        </Button>
      </header>
      <PillToggleGroup aria-label="Filter conversations" items={FILTERS} value={filter} onValueChange={(v) => v && setFilter(v)} />
      <ul className="pg-msg-items">
        {shown.map((c) => {
          const last = [...c.thread].reverse().find((t) => t.kind === 'msg') as Extract<Item, { kind: 'msg' }> | undefined;
          return (
            <li key={c.id}>
              <button type="button" className="pg-msg-item ds-focus-ring" aria-current={c.id === selected || undefined} data-unread={c.unread || undefined} onClick={() => onSelect(c)}>
                <ConversationAvatar c={c} size="lg" />
                <span className="pg-msg-item-body">
                  <span className="pg-msg-item-top">
                    <span className="pg-msg-item-name">{c.name}</span>
                    <span className="pg-msg-item-time">{c.time}</span>
                  </span>
                  <span className="pg-msg-item-preview">
                    {last?.me ? 'You: ' : ''}
                    {last?.text}
                  </span>
                  <span className="pg-msg-item-status" data-tone={c.status.tone}>
                    <span>{c.status.text}</span>
                  </span>
                </span>
                {c.unread && <span className="pg-msg-dot" aria-label="Unread" />}
              </button>
            </li>
          );
        })}
        {shown.length === 0 && <li className="pg-msg-empty">You’re all caught up.</li>}
      </ul>
    </section>
  );
}

function Thread({ c, onSend }: { c: Conversation; onSend: (text: string) => void }) {
  const { panel, open } = useClientPanel();
  const [draft, setDraft] = useState('');
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end' });
  }, [c.id, c.thread.length]);
  const first = c.name.split(' ')[0];
  const send = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onSend(draft.trim());
    setDraft('');
  };
  return (
    <section className="pg-msg-thread" aria-label={`Conversation with ${c.name}`}>
      <header className="pg-msg-thread-head">
        <ConversationAvatar c={c} size="md" />
        <div className="pg-msg-thread-who">
          <h2 className="pg-msg-thread-name">{c.name}</h2>
          <p className="pg-label">{c.status.text}</p>
        </div>
        {c.panel && !panel && (
          <Button variant="secondary" size="sm" onClick={() => open(c.panel!)}>
            Show details
          </Button>
        )}
      </header>

      <div className="pg-msg-scroll">
        <ol className="pg-msg-items-thread">
          {c.thread.map((t, i) => {
            if (t.kind === 'day')
              return (
                <li key={i} className="pg-msg-day">
                  <span>{t.text}</span>
                </li>
              );
            if (t.kind === 'note')
              return (
                <li key={i} className="pg-msg-note">
                  <I.clock size={14} /> {t.text}
                </li>
              );
            if (t.kind === 'card') {
              const active = panel?.type === t.panel.type && panel?.id === t.panel.id;
              return (
                <li key={i} className="pg-msg-card" data-active={active || undefined}>
                  <p className="pg-msg-card-eyebrow" data-tone={t.tone}>
                    {t.eyebrow}
                  </p>
                  <p className="pg-msg-card-title">{t.title}</p>
                  <p className="pg-msg-card-meta">{t.meta}</p>
                  <ActionLink className="pg-msg-link" onClick={() => open(t.panel)}>
                    {t.action}
                  </ActionLink>
                </li>
              );
            }
            const next = c.thread[i + 1];
            const lastInGroup = !(next && next.kind === 'msg' && Boolean(next.me) === Boolean(t.me));
            return (
              <li key={i} className="pg-msg-bubble" data-me={t.me || undefined} data-last={lastInGroup || undefined}>
                {!t.me && (lastInGroup ? <ConversationAvatar c={c} size="sm" /> : <span className="pg-msg-avatar-space" />)}
                <div>
                  <p>{t.text}</p>
                  {lastInGroup && <span className="pg-msg-time">{t.time}</span>}
                </div>
              </li>
            );
          })}
        </ol>
        <div ref={end} />
      </div>

      <p className="pg-msg-response">
        <I.clock size={14} /> {c.brand ? 'Hireup usually replies within a day' : `${first} usually replies within an hour`}
      </p>
      <form className="pg-msg-compose" onSubmit={send}>
        <label className="ds-visually-hidden" htmlFor="msg-draft">
          Message {first}
        </label>
        <textarea
          id="msg-draft"
          rows={2}
          placeholder={`Write to ${first}…`}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) send(e);
          }}
        />
        <div className="pg-msg-compose-bar">
          <Button type="button" variant="ghost" iconOnly aria-label="Add a photo">
            <I.image size={18} />
          </Button>
          <span className="pg-label">Messages stay between you, {first} and Hireup.</span>
          <button type="submit" aria-label="Send" className="pg-msg-send ds-focus-ring" disabled={!draft.trim()}>
            <I.send size={18} />
          </button>
        </div>
      </form>
    </section>
  );
}

/* ── Page ────────────────────────────────────────────────────────────── */

function Messages() {
  const { panel, open, close } = useClientPanel();
  const [items, setItems] = useState(() => CONVERSATIONS.map((x) => (x.id === 'jessica' ? { ...x, unread: false } : x)));
  const [selected, setSelected] = useState('jessica');
  const c = items.find((x) => x.id === selected)!;

  const select = (next: Conversation) => {
    setSelected(next.id);
    setItems((all) => all.map((x) => (x.id === next.id ? { ...x, unread: false } : x)));
    if (next.panel) open(next.panel);
    else close();
  };
  const send = (text: string) =>
    setItems((all) => all.map((x) => (x.id === selected ? { ...x, time: 'Now', thread: [...x.thread, { kind: 'msg', me: true, text, time: 'Just now' }] } : x)));

  return (
    <AppShell layout="full" className="pg-msg-shell" nav={<ClientNav current="messages" />} panel={panel && <ClientPanelHost />}>
      <div className="pg-msg">
        <ConversationList items={items} selected={selected} onSelect={select} />
        <Thread c={c} onSend={send} />
      </div>
    </AppShell>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <ClientPanelProvider initial={{ type: 'booking', id: 'jessica-tue' }} inMessages>
        <Messages />
      </ClientPanelProvider>
    </ToastProvider>
  </StrictMode>,
);
