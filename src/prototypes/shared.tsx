/*
 * Shared prototype pieces: icons, the brand mark and the nav rail.
 */
import { useState, type ReactNode, type SVGProps } from 'react';
import { NavBookingsIcon, NavClientsIcon, NavExploreIcon, NavHomeIcon, NavMessagesIcon, NavProfileIcon, NavRail } from '../index';
import { FlowMenu } from './flow-menu';

/* ── Icons (simple stroke icons on a 24px grid) ─────────────────────── */

type IconProps = SVGProps<SVGSVGElement> & { size?: number };
function Icon({ size = 16, children, ...props }: IconProps & { children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      {children}
    </svg>
  );
}
const make = (paths: ReactNode) => (p: IconProps) => <Icon {...p}>{paths}</Icon>;

export const I = {
  flow: make(<><circle cx="6" cy="5.5" r="2.5" /><circle cx="18" cy="18.5" r="2.5" /><path d="M8.5 5.5H15a3.5 3.5 0 0 1 0 7H9a3.5 3.5 0 0 0 0 7h6.5" /></>),
  car: make(<><path d="M5 16V11l2-5h10l2 5v5" /><path d="M3 16h18v3H3zM7 19v1.5M17 19v1.5M5 11h14" /></>),
  play: make(<path d="M8 5.5v13l11-6.5z" />),
  lockCheck: make(<><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M9.5 15.5l2 2 3-3.5" /></>),
  help: make(<path d="M4 5h16v11H9l-5 4z" />),
  spinner: make(<path d="M12 3a9 9 0 1 0 9 9" />),
  sync: make(<><path d="M19.5 12a7.5 7.5 0 0 1-12.8 5.3M4.5 12a7.5 7.5 0 0 1 12.8-5.3" /><path d="M17.5 3.5v3.3h-3.3M6.5 20.5v-3.3h3.3" /></>),
  search: make(<><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></>),
  send: make(<path d="M12 19V5M6 11l6-6 6 6" />),
  image: make(<><rect x="3.5" y="4.5" width="17" height="15" rx="2" /><circle cx="9" cy="10" r="1.75" /><path d="M20.5 16l-5-5-9 8.5" /></>),
  clock: make(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>),
  more: make(<><circle cx="5.5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="18.5" cy="12" r="1" /></>),
  home: make(<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />),
  calendar: make(<><rect x="3.5" y="5" width="17" height="15.5" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4" /></>),
  calendarX: make(<><rect x="3.5" y="5" width="17" height="15.5" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4M10 13l4 4M14 13l-4 4" /></>),
  compass: make(<><circle cx="12" cy="12" r="9" /><path d="M15.5 8.5l-2 5-5 2 2-5z" /></>),
  user: make(<><circle cx="12" cy="12" r="9" /><circle cx="12" cy="10" r="3" /><path d="M6.5 18.5c1.2-2.2 3.2-3.3 5.5-3.3s4.3 1.1 5.5 3.3" /></>),
  person: make(<><circle cx="12" cy="8" r="3.5" /><path d="M5 20c1.2-3.6 3.8-5.5 7-5.5s5.8 1.9 7 5.5" /></>),
  clients: make(<><rect x="4" y="3.5" width="16" height="17" rx="2" /><circle cx="12" cy="10" r="2.5" /><path d="M8 16.5c.8-1.6 2.2-2.4 4-2.4s3.2.8 4 2.4" /></>),
  message: make(<path d="M4 5h16v11H9l-5 4z" />),
  chat: make(<><path d="M4 5h12v8H8l-4 3z" /><path d="M16 9h4v8l-3-2.5h-6v-1.5" /></>),
  file: make(<><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4M9 12h6M9 16h6" /></>),
  thumbUp: make(<path d="M7 10v10H4V10zM7 10l4-7c1.5 0 2.5 1 2.2 2.6L12.6 9H19a2 2 0 0 1 2 2.3l-1.2 6.9A2 2 0 0 1 17.8 20H7" />),
  lock: make(<><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /></>),
  team: make(<><circle cx="9" cy="8" r="3" /><circle cx="17" cy="9" r="2.5" /><path d="M3.5 19c.9-3 3-4.5 5.5-4.5s4.6 1.5 5.5 4.5M15 14.6c2.6-.4 4.6.9 5.5 3.9" /></>),
  face: make(<><circle cx="12" cy="12" r="9" /><path d="M9 10h.01M15 10h.01M9 15h6" /></>),
  smile: make(<><circle cx="12" cy="12" r="9" /><path d="M9 10h.01M15 10h.01M8.5 14a4.5 4.5 0 0 0 7 0" /></>),
  tick: make(<path d="M5 12.5l4.5 4.5L19 7" />),
  warning: make(<><path d="M12 4l9 16H3z" /><path d="M12 10v4M12 17h.01" /></>),
  cloud: make(<path d="M7 18h10a4 4 0 0 0 .6-8 6 6 0 0 0-11.4 1.5A3.3 3.3 0 0 0 7 18z" />),
  pencil: make(<path d="M15 4l5 5-11 11H4v-5z" />),
  wheelchair: make(<><circle cx="10" cy="4.5" r="1.5" /><path d="M10 8v6h6l2 5M7.5 11a5.5 5.5 0 1 0 7.2 7" /></>),
  bath: make(<><path d="M3 12h18v3a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z" /><path d="M6 12V5a2 2 0 0 1 3.5-1.3" /></>),
  house: make(<><path d="M4 10l8-6 8 6v10H4z" /><path d="M10 20v-5h4v5" /></>),
  community: make(<><circle cx="12" cy="7" r="2.5" /><circle cx="5.5" cy="10" r="2" /><circle cx="18.5" cy="10" r="2" /><path d="M8 20c.6-3 2-4.5 4-4.5s3.4 1.5 4 4.5M2.5 18c.4-2 1.4-3 3-3M21.5 18c-.4-2-1.4-3-3-3" /></>),
  brain: make(<><path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V5a2 2 0 0 0-3-1z" /><path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1" /></>),
  meal: make(<><path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10" /><path d="M17 3c-2 1-3 3.5-3 6h3v12" /></>),
  book: make(<><path d="M12 6c-2-1.5-5-2-8-1.5v14c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-14c-3-.5-6 0-8 1.5z" /><path d="M12 6v14" /></>),
  heart: make(<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />),
  flower: make(<><circle cx="12" cy="9" r="2.5" /><path d="M12 6.5V4M14.5 9H17M12 11.5V21M9.5 9H7M12 21c-2 0-4-1.5-4.5-4 2 0 4 1.5 4.5 4zM12 21c2 0 4-1.5 4.5-4-2 0-4 1.5-4.5 4z" /></>),
  cat: make(<><path d="M5 20V9l2-5 3 4h4l3-4 2 5v11z" /><path d="M9.5 13h.01M14.5 13h.01M11 16h2" /></>),
  shield: make(<><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" /><path d="M9 12l2 2 4-4" /></>),
  cake: make(<><path d="M4 21h16v-8H4z" /><path d="M4 16c2 1.5 4 1.5 6 0s4-1.5 6 0 3 1 4 0M12 13V9M12 6.5v.01" /></>),
  speech: make(<><path d="M4 5h16v11H10l-4 3v-3H4z" /><path d="M8 9h8M8 12h5" /></>),
  pin: make(<><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></>),
  checkCircle: make(<><circle cx="12" cy="12" r="9" /><path d="M8 12.5l2.5 2.5L16 9.5" /></>),
  circle: make(<circle cx="12" cy="12" r="8.5" />),
  certificate: make(<><rect x="3" y="4" width="18" height="13" rx="1.5" /><path d="M7 9h10M7 12h6" /><circle cx="16" cy="17" r="2.5" /><path d="M14.5 19l-.5 2.5 2-1 2 1-.5-2.5" /></>),
};

/** Placeholder brand mark: swap in the real Hireup logo. */
const LOGO = [
  'M15.8266 18.7614C15.8266 14.7149 15.8282 10.6684 15.8251 6.62196C15.8251 5.92027 15.9054 5.25239 16.5397 4.81815C16.7683 4.66213 17.0281 4.54454 17.2857 4.44002C20.7404 3.04354 24.1975 1.65168 27.6545 0.259818C27.7248 0.231381 27.8035 0.219084 27.87 0.183731C28.6565 -0.227449 29.3192 0.13608 29.3161 1.23051C29.3008 7.24911 29.3245 13.2669 29.3039 19.2855C29.2855 24.4141 25.9699 29.2146 21.2174 31.0929C19.7453 31.6747 18.2297 32.0021 16.6483 32.019C16.007 32.026 15.8274 31.8346 15.8274 31.1698C15.8274 27.9426 15.8274 24.7162 15.8274 21.489C15.8274 20.5798 15.8274 19.6706 15.8274 18.7614H15.8266Z',
  'M13.4456 19.2939C13.4456 23.2635 13.4456 27.2339 13.4456 31.2035C13.4456 31.8729 13.3034 32.0305 12.6491 32.0166C9.33888 31.9482 6.46733 30.77 4.05514 28.4997C1.84014 26.4153 0.543857 23.8322 0.115074 20.8172C0.028706 20.2123 0.0195342 19.5921 0.0157126 18.9795C0.00348346 16.9436 0.0317633 14.9069 0.000426183 12.871C-0.0148602 11.8719 0.380293 11.2309 1.312 10.8628C4.30354 9.67994 7.28515 8.471 10.2698 7.27127C10.8599 7.03456 11.4499 6.79938 12.0346 6.5496C12.9778 6.14687 13.4624 6.64643 13.4547 7.53796C13.4257 10.7267 13.4448 13.9155 13.4456 17.1035C13.4456 17.8336 13.4456 18.563 13.4456 19.2931V19.2939Z',
  'M44.0265 13.7058H51.6146V6.33988H55.7068V25.4186H51.6238V17.68H44.0265V25.4194H39.9305V6.34218H44.0265V13.7058Z',
  'M108.619 11.9724H112.523V13.6994C112.709 13.4949 112.821 13.3704 112.935 13.2482C114.101 12.0055 115.571 11.5658 117.221 11.6319C120.109 11.748 122.567 14.0214 123.116 17.1917C123.492 19.3606 123.147 21.3996 121.84 23.2118C120.106 25.6144 117.051 26.4521 114.395 25.2777C113.752 24.9941 113.211 24.583 112.776 24.0304C112.723 23.9627 112.685 23.8836 112.64 23.809C112.608 23.829 112.575 23.8482 112.542 23.8682V31.1011H108.619V11.9732L108.619 11.9724ZM112.41 18.6804C112.407 20.6172 113.921 22.1904 115.799 22.1989C117.755 22.2081 119.303 20.6756 119.309 18.7234C119.315 16.7821 117.78 15.2057 115.879 15.2011C113.952 15.1965 112.414 16.739 112.41 18.6804Z',
  'M90.3071 19.7935H80.4428C80.3144 20.6989 81.1345 21.8225 82.2963 22.2691C83.5971 22.7694 85.3421 22.7371 86.4977 20.8964C87.5884 21.3337 88.6837 21.7726 89.8172 22.2276C89.4449 23.0054 88.939 23.6448 88.3122 24.192C87.2055 25.1573 85.9008 25.6538 84.4562 25.776C82.576 25.9351 80.786 25.6369 79.2374 24.4802C77.251 22.9961 76.4462 20.9349 76.479 18.4962C76.5234 15.2513 78.5671 12.5491 81.697 11.8074C85.7143 10.8552 89.5412 13.0325 90.181 17.5171C90.2849 18.2457 90.265 18.9927 90.3056 19.7943L90.3071 19.7935ZM86.354 17.1751C86.3357 15.8631 85.0417 14.741 83.5551 14.7249C81.9676 14.708 80.4711 15.8708 80.4275 17.1751H86.3548H86.354Z',
  'M105.23 11.9718V25.4124H101.28V23.8922C100.832 24.2987 100.448 24.7522 99.9709 25.0635C97.0214 26.991 93.1959 25.3094 92.5745 21.8255C92.4943 21.3736 92.4484 20.9102 92.4469 20.4513C92.4354 17.7614 92.4469 15.0722 92.4339 12.3822C92.4324 12.0271 92.5318 11.928 92.8841 11.9372C93.8899 11.9618 94.8966 11.9449 95.9024 11.9441C96.0522 11.9441 96.202 11.9441 96.4061 11.9441V12.4691C96.4061 14.6979 96.4 16.9259 96.4122 19.1548C96.4145 19.5736 96.4512 20.0017 96.5414 20.4098C96.7508 21.3575 97.4119 21.9769 98.2909 22.113C99.3632 22.279 100.303 21.8824 100.806 21.0454C101.167 20.446 101.278 19.7827 101.278 19.0956C101.28 16.8668 101.278 14.6387 101.278 12.4099C101.278 12.2723 101.278 12.1347 101.278 11.9718H105.229H105.23Z',
  'M66.825 11.9613H70.7001V13.9449C70.7253 13.9511 70.7506 13.958 70.7758 13.9641C70.8828 13.7974 70.9837 13.626 71.0983 13.4646C72.043 12.1303 73.3317 11.5332 74.9513 11.6746C75.0514 11.683 75.218 11.8421 75.2195 11.9336C75.2348 13.1887 75.2264 14.4437 75.2226 15.6988C75.2226 15.7211 75.2004 15.7433 75.1821 15.7772C74.2213 15.5489 73.2797 15.6065 72.4275 16.1415C71.3024 16.8478 70.8339 17.9714 70.7865 19.2326C70.7162 21.0871 70.7559 22.9463 70.749 24.8031C70.749 24.9937 70.749 25.1836 70.749 25.4111H66.8258V11.962L66.825 11.9613Z',
  'M63.4274 11.9696V25.4117H59.4981V11.9696H63.4274Z',
  'M63.7553 8.06313C63.7439 9.35431 62.7266 10.3627 61.4448 10.3542C60.176 10.3458 59.1473 9.29898 59.1549 8.0247C59.1618 6.72353 60.2013 5.70365 61.5021 5.71902C62.7885 5.73439 63.7676 6.75273 63.7561 8.0639L63.7553 8.06313Z',
];

/** The Hireup shield mark (from the brand file). Takes the current text colour. */
export function BrandMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-1 0 31.4 32.1" aria-hidden="true" className="pg-brand-mark">
      {LOGO.slice(0, 2).map((d) => (
        <path key={d} d={d} fill="currentColor" />
      ))}
    </svg>
  );
}

/** The full Hireup logo: shield and wordmark, as a vector from the brand file. */
export function HireupLogo({ height = 32 }: { height?: number }) {
  return (
    <svg height={height} width={(height * 124) / 33} viewBox="0 0 124 33" role="img" aria-label="Hireup" className="pg-logo">
      {LOGO.map((d) => (
        <path key={d} d={d} fill="currentColor" />
      ))}
    </svg>
  );
}

export const PEOPLE = '/prototypes/people/';

/* ── Nav and help ────────────────────────────────────────────────────── */

const NavIcon = ({ id }: { id: string }) => {
  const Icon = { home: NavHomeIcon, bookings: NavBookingsIcon, explore: NavExploreIcon, profile: NavProfileIcon, clients: NavClientsIcon, messages: NavMessagesIcon }[id]!;
  return <Icon />;
};

const NAV = [
  { id: 'home', label: 'Home', icon: <NavIcon id="home" />, href: '/dashboard.html' },
  { id: 'bookings', label: 'Bookings', icon: <NavIcon id="bookings" />, href: '/bookings.html' },
  { id: 'explore', label: 'Explore', icon: <NavIcon id="explore" />, href: '/explore.html' },
  { id: 'profile', label: 'My Profile', icon: <NavIcon id="profile" />, href: '/profile.html' },
  { id: 'clients', label: 'Clients', icon: <NavIcon id="clients" />, href: '/clients.html' },
  { id: 'messages', label: 'Messages', icon: <NavIcon id="messages" />, href: '/messages.html' },
  { id: 'flow', label: 'Flow', icon: <I.flow />, href: undefined },
];

/** Day 0 (before approval): every item goes to a pre-approval page, most of them empty states. */
const DAY0_HREFS: Record<string, string> = {
  home: '/day0.html',
  bookings: '/bookings-new.html',
  explore: '/explore-new.html',
  profile: '/profile-new.html',
  clients: '/clients-new.html',
  messages: '/messages-new.html',
};

/**
 * Client side. Three lifecycles, each with its own nav so a demo never jumps
 * between them: `day0` (onboarding to Day 0), `searching` (in-life, before a
 * connection) and `connected` (in-life, with a support team). Pages shared by
 * more than one lifecycle carry it in the URL as ?stage=.
 */
export type ClientStage = 'day0' | 'searching' | 'connected';
const CLIENT_LABELS: Record<string, string> = { explore: 'Search', clients: 'My team' };
const CLIENT_HREFS: Record<ClientStage, Record<string, string>> = {
  day0: {
    home: '/client-day0.html',
    bookings: '/client-bookings-new.html',
    explore: '/client-explore.html?intro=1',
    profile: '/client-profile.html',
    clients: '/client-team-new.html',
    messages: '/client-messages-new.html',
  },
  searching: {
    home: '/client-dashboard.html',
    bookings: '/client-bookings-new.html?stage=searching',
    explore: '/client-explore.html?stage=searching',
    profile: '/client-profile.html?stage=searching',
    clients: '/client-team-new.html?stage=searching',
    messages: '/client-messages-new.html?stage=searching',
  },
  connected: {
    home: '/client-dashboard.html?stage=connected',
    bookings: '/client-bookings.html',
    explore: '/client-explore.html?stage=connected',
    profile: '/client-profile-life.html',
    clients: '/client-team.html',
    messages: '/client-messages.html',
  },
};

const STAGE_KEY = 'hireup-client-stage';

/**
 * Which client lifecycle this page is in. An explicit page or ?stage= sets it
 * and is remembered for the session, so a shared page reached without the
 * parameter (Flow menu, typed URL, browser Back) stays in the lifecycle the
 * person is in rather than falling back to Day 0.
 */
export function clientStage(): ClientStage {
  const q = new URLSearchParams(location.search);
  const s = q.get('stage');
  const page = location.pathname;
  let stage: ClientStage | null = null;
  if (s === 'searching' || s === 'connected') stage = s;
  else if (page === '/client-bookings.html' || page === '/client-team.html' || page === '/client-messages.html' || page === '/client-profile-life.html') stage = 'connected';
  else if (page === '/client-dashboard.html') stage = q.get('day') === '2' ? 'connected' : 'searching';
  else if (page === '/client-day0.html' || page === '/client-onboarding.html') stage = 'day0';
  else if (page === '/client-explore.html' && q.has('intro')) stage = 'day0';
  if (stage) {
    try { sessionStorage.setItem(STAGE_KEY, stage); } catch { /* storage unavailable */ }
    return stage;
  }
  try {
    const saved = sessionStorage.getItem(STAGE_KEY);
    if (saved === 'searching' || saved === 'connected') return saved;
  } catch { /* storage unavailable */ }
  return 'day0';
}

/** A client page in the current lifecycle (nav id), with extra query such as "post=1". */
export function clientHref(id: string, extra = ''): string {
  const href = CLIENT_HREFS[clientStage()][id];
  if (!extra) return href;
  return href + (href.includes('?') ? '&' : '?') + extra;
}

/** This page's URL with only its lifecycle kept, for closing a dialog. */
export const stageUrl = () => location.pathname + (new URLSearchParams(location.search).has('stage') ? `?stage=${clientStage()}` : '');

/**
 * The app nav. `phase` keeps the two time periods apart: `day0` links to the
 * pre-approval pages (Day 0 dashboard, empty states), `inlife` (default) to the
 * approved pages. Flow (the demo menu) crosses both.
 */
export function Nav({ current, dot, phase = 'inlife', onLocked }: { current: string; dot?: string; phase?: 'day0' | 'inlife' | 'client' | 'clientLife'; onLocked?: (label: string) => void }) {
  const [flow, setFlow] = useState(false);
  const client = phase === 'client' || phase === 'clientLife';
  const stage = client ? clientStage() : 'day0';
  const hrefs = client ? CLIENT_HREFS[stage] : DAY0_HREFS;
  const locked = (id: string) => phase !== 'inlife' && id !== 'flow' && !hrefs[id];
  return (
    <>
      <NavRail
        items={NAV.map((n) => ({
          ...n,
          href: n.id === 'flow' || locked(n.id) ? undefined : phase === 'inlife' ? inlifeHref(n.href) : hrefs[n.id],
          icon: n.icon,
          locked: locked(n.id),
          lockedHint: client ? 'Available after your first booking' : 'Unlocks once you’re approved',
          label: (client && CLIENT_LABELS[n.id]) || n.label,
          dot: n.id === dot,
        }))}
        value={current}
        onValueChange={(id) => {
          if (id === 'flow') setFlow(true);
          else if (locked(id)) onLocked?.(NAV.find((n) => n.id === id)?.label ?? id);
        }}
        brand={<BrandMark size={26} />}
        className="pg-nav"
        data-phase={client ? `client-${stage}` : phase}
      />
      <FlowMenu open={flow} onOpenChange={setFlow} />
    </>
  );
}

/**
 * Worker in-life has a Meet & Greet cycle (?mg=): while it's in the URL, every
 * nav link keeps it, so Home returns to the dashboard with the request rather
 * than the plain in-life one.
 */
function inlifeHref(href?: string) {
  if (!href || !new URLSearchParams(location.search).has('mg')) return href;
  return href + (href.includes('?') ? '&' : '?') + 'mg=1';
}

/** Nav for the Day 0 pages. */
export function Day0Nav({ current }: { current: string }) {
  return <Nav current={current} phase="day0" />;
}

/** Nav for the client pages. */
export function ClientNav({ current }: { current: string }) {
  return <Nav current={current} phase="client" />;
}

/**
 * Modal state kept in the URL: each open modal has its own query (?budget=1,
 * ?worker=liam&full=1 ...), so it can be shared, reloaded and reviewed directly.
 * Changes replace the current entry and keep the lifecycle (?stage=) intact.
 */
/** Change some query parameters without reloading (null removes one). */
export function setParams(patch: Record<string, string | null>) {
  const q = new URLSearchParams(location.search);
  for (const [k, v] of Object.entries(patch)) (v == null ? q.delete(k) : q.set(k, v));
  const s = q.toString();
  history.replaceState(null, '', location.pathname + (s ? `?${s}` : '') + location.hash);
}

export function useUrl() {
  const [, bump] = useState(0);
  const params = () => new URLSearchParams(location.search);
  return {
    has: (k: string) => params().has(k),
    get: (k: string) => params().get(k),
    set: (patch: Record<string, string | null>) => {
      const q = params();
      for (const [k, v] of Object.entries(patch)) (v == null ? q.delete(k) : q.set(k, v));
      const s = q.toString();
      history.replaceState(null, '', location.pathname + (s ? `?${s}` : '') + location.hash);
      bump((n) => n + 1);
    },
  };
}
