/*
 * Prototype: Messages. Three columns, like Airbnb's inbox: conversations on the
 * left, the thread in the middle, and details on the right. Booking and request
 * cards inside a thread open their details in the side panel, which uses the
 * same panels as the other pages.
 */
import { StrictMode, useEffect, useRef, useState, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { ActionLink, AppShell, Avatar, Button, PillToggleGroup, ToastProvider, type TagTone } from '../index';
import { BOOKINGS, PanelHost, PanelProvider, REQUESTS, usePanel, type PanelSpec } from './panels';
import { BrandMark, I, Nav, PEOPLE } from './shared';
import './pages.css';

/* ── Data ────────────────────────────────────────────────────────────── */

type Item =
  | { kind: 'day'; text: string }
  | { kind: 'msg'; me?: boolean; text: string; time: string }
  | {
      kind: 'card';
      panel: PanelSpec;
      eyebrow: string;
      tone: TagTone;
      title: string;
      meta: string;
      action: string;
    }
  | { kind: 'note'; text: string };

interface Conversation {
  id: string;
  name: string;
  initials: string;
  photo?: string;
  brand?: boolean;
  time: string;
  unread?: boolean;
  /** One line under the preview: what the conversation is about. */
  status: { tone: 'success' | 'warning' | 'accent' | 'muted'; text: string };
  /** The panel the conversation opens beside it. */
  panel?: PanelSpec;
  thread: Item[];
}

const booking = (id: string, eyebrow: string, tone: TagTone = 'success', action = 'See booking'): Item => {
  const b = BOOKINGS[id];
  return {
    kind: 'card',
    panel: { type: 'booking', id },
    eyebrow,
    tone,
    title: b.title,
    meta: `${b.when} · ${b.where}`,
    action,
  };
};
const request = (id: string, eyebrow = 'New request'): Item => {
  const r = REQUESTS[id];
  return {
    kind: 'card',
    panel: { type: 'request', id },
    eyebrow,
    tone: 'accent',
    title: r.title,
    meta: `${r.when} · ${r.pay}`,
    action: 'View request',
  };
};

const CONVERSATIONS: Conversation[] = [
  {
    id: 'david',
    name: 'David M',
    initials: 'DA',
    photo: `${PEOPLE}david.png`,
    time: '9:12am',
    unread: true,
    status: {
      tone: 'success',
      text: 'Confirmed · Today 10am – 12pm · Redfern',
    },
    panel: { type: 'booking', id: 'david' },
    thread: [
      { kind: 'day', text: 'Monday 23 November' },
      booking('david', 'Booking confirmed'),
      {
        kind: 'msg',
        text: 'Hi Jessica, can we start 15 minutes later this week? I have a phone appointment at 9:45.',
        time: '6:12pm',
      },
      {
        kind: 'msg',
        me: true,
        text: 'No problem at all, David. I’ll be there at 10:15.',
        time: '6:20pm',
      },
      { kind: 'day', text: 'Today' },
      {
        kind: 'msg',
        text: 'Morning! Can we go to the record shop on Enmore Rd today? They have a new jazz section.',
        time: '9:10am',
      },
      {
        kind: 'msg',
        text: 'Also it looks like rain, so I’ll bring my poncho 🙂',
        time: '9:12am',
      },
    ],
  },
  {
    id: 'lily',
    name: 'Lily S',
    initials: 'LS',
    photo: `${PEOPLE}lily.png`,
    time: '8:40am',
    unread: true,
    status: { tone: 'accent', text: 'Request · Fri 27 Nov, 1pm – 5pm' },
    panel: { type: 'request', id: 'lily' },
    thread: [
      { kind: 'day', text: 'Today' },
      request('lily'),
      {
        kind: 'msg',
        text: 'Hi Jessica! I saw you’re free on Friday afternoons. I’m looking for someone regular to help with shopping and getting to pottery.',
        time: '8:38am',
      },
      {
        kind: 'msg',
        text: 'Happy to have a quick call first if you’d like.',
        time: '8:40am',
      },
    ],
  },
  {
    id: 'omar',
    name: 'Omar R',
    initials: 'OR',
    photo: `${PEOPLE}omar-2.png`,
    time: 'Yesterday',
    status: { tone: 'warning', text: 'Waiting to confirm · Thu 3pm – 5pm' },
    panel: { type: 'booking', id: 'omar2' },
    thread: [
      { kind: 'day', text: 'Tuesday 24 November' },
      {
        kind: 'msg',
        text: 'Hey Jess, any chance you could do an extra afternoon this week? Some friends are heading to Bondi on Thursday.',
        time: '4:02pm',
      },
      {
        kind: 'msg',
        me: true,
        text: 'Sounds fun! I’ve sent you a booking for Thursday 3 to 5pm. Can you confirm when you get a chance?',
        time: '4:15pm',
      },
      booking('omar2', 'Waiting for Omar', 'neutral'),
      {
        kind: 'note',
        text: 'Hireup will remind Omar to confirm tomorrow morning.',
      },
    ],
  },
  {
    id: 'leila',
    name: 'Leila L',
    initials: 'LL',
    photo: `${PEOPLE}leila.png`,
    time: 'Mon',
    status: {
      tone: 'success',
      text: 'Confirmed · Wed 9am – 11:30am · Marrickville',
    },
    panel: { type: 'booking', id: 'leila' },
    thread: [
      { kind: 'day', text: 'Monday 23 November' },
      {
        kind: 'msg',
        text: 'I got the job!! Can we practise the train trip to the office on Wednesday?',
        time: '11:20am',
      },
      {
        kind: 'msg',
        me: true,
        text: 'Leila that’s amazing, congratulations! Yes, let’s do the full trip and time it.',
        time: '11:31am',
      },
      booking('leila', 'Booking updated', 'success'),
      { kind: 'msg', text: 'Thanks Jess! See you Wednesday', time: '11:40am' },
    ],
  },
  {
    id: 'mia',
    name: 'Mia T',
    initials: 'MT',
    time: 'Sun',
    status: { tone: 'accent', text: 'Quick Job · Thu 26 Nov, 1pm – 3pm' },
    panel: { type: 'request', id: 'quick' },
    thread: [
      { kind: 'day', text: 'Sunday 22 November' },
      request('quick', 'Quick Job'),
      {
        kind: 'msg',
        text: 'Hi! Would you be able to come to the Marrickville markets with me on Thursday? I’d love help with the bus there.',
        time: '2:14pm',
      },
    ],
  },
  {
    id: 'luke',
    name: 'Luke C',
    initials: 'LC',
    photo: `${PEOPLE}luke.png`,
    time: '19 Nov',
    status: { tone: 'success', text: 'Confirmed · Thu 10am – 12:30pm' },
    panel: { type: 'booking', id: 'luke' },
    thread: [
      { kind: 'day', text: 'Thursday 19 November' },
      {
        kind: 'msg',
        text: 'Souths are playing Thursday arvo replay at the pub, keen?',
        time: '5:45pm',
      },
      {
        kind: 'msg',
        me: true,
        text: 'Always! Canal walk after?',
        time: '5:50pm',
      },
      booking('luke', 'Booking confirmed'),
    ],
  },
  {
    id: 'hireup',
    name: 'Hireup',
    initials: 'HU',
    brand: true,
    time: '18 Nov',
    status: { tone: 'muted', text: 'Your CPR certificate expires in 28 days' },
    panel: { type: 'renewal' },
    thread: [
      { kind: 'day', text: 'Wednesday 18 November' },
      {
        kind: 'msg',
        text: 'Hi Jessica, your CPR certificate expires on 16 December. Upload your renewal by 25 November so you can keep getting booked.',
        time: '10:00am',
      },
      {
        kind: 'card',
        panel: { type: 'renewal' },
        eyebrow: 'Action needed',
        tone: 'danger',
        title: 'Upload your CPR renewal',
        meta: 'Takes about 2 minutes',
        action: 'Upload renewal',
      },
    ],
  },
];

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'unread', label: 'Unread' },
  { value: 'requests', label: 'Requests' },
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
  const shown = items.filter((c) => (filter === 'unread' ? c.unread : filter === 'requests' ? c.panel?.type === 'request' : true));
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
  const { panel, open } = usePanel();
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
        <I.clock size={14} /> {c.brand ? 'Hireup usually replies within a day' : `${first} usually replies within 30 minutes`}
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
  const { panel, open, close } = usePanel();
  const [items, setItems] = useState(() => CONVERSATIONS.map((x) => (x.id === 'david' ? { ...x, unread: false } : x)));
  const [selected, setSelected] = useState('david');
  const c = items.find((x) => x.id === selected)!;

  const select = (next: Conversation) => {
    setSelected(next.id);
    setItems((all) => all.map((x) => (x.id === next.id ? { ...x, unread: false } : x)));
    if (next.panel) open(next.panel);
    else close();
  };
  const send = (text: string) =>
    setItems((all) =>
      all.map((x) =>
        x.id === selected
          ? {
              ...x,
              time: 'Now',
              thread: [...x.thread, { kind: 'msg', me: true, text, time: 'Just now' }],
            }
          : x,
      ),
    );

  return (
    <AppShell layout="full" className="pg-msg-shell" nav={<Nav current="messages" />} panel={panel && <PanelHost />}>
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
      <PanelProvider initial={{ type: 'booking', id: 'david' }} inMessages>
        <Messages />
      </PanelProvider>
    </ToastProvider>
  </StrictMode>,
);
