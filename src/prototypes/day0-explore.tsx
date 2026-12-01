/*
 * Day 0 → Explore: a draggable map of Sydney with clustered clients.
 * Panning or zooming re-counts the clusters, the "clients ready to match"
 * heading and the six client cards, which show the clients nearest the
 * middle of the map.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ActionLink, Button, Callout, EmptyState, Input, Pill, PillGroup, Popover, SegmentedControl } from '../index';
import { ChevronDownIcon } from '../components/icons';
import { I, PEOPLE } from './shared';

/* ── Demo data ───────────────────────────────────────────────────────── */

export type Support = 'wheelchair' | 'personal' | 'house' | 'community';
export const SUPPORT: { id: Support; label: string; icon: keyof typeof I }[] = [
  { id: 'wheelchair', label: 'Wheelchair support', icon: 'wheelchair' },
  { id: 'personal', label: 'Personal care and hygiene', icon: 'bath' },
  { id: 'house', label: 'Help around the house', icon: 'house' },
  { id: 'community', label: 'Out in the community', icon: 'community' },
];

export interface Client {
  id: number;
  initials: string;
  suburb: string;
  lat: number;
  lng: number;
  hours: number;
  days: 'Weekdays' | 'Weekends';
  what: string;
  support: Support[];
  photo: string;
}

const HOME: [number, number] = [-33.9111, 151.1548]; // Marrickville
export const RATE = 51.31;
export const HOME_LL = { lat: HOME[0], lng: HOME[1] };

// Suburb, lat, lng, how many clients live there.
export const SUBURBS: [string, number, number, number][] = [
  ['Marrickville', -33.9111, 151.1548, 9],
  ['Dulwich Hill', -33.9048, 151.1386, 6],
  ['Petersham', -33.8946, 151.1547, 5],
  ['Newtown', -33.8978, 151.1793, 8],
  ['Leichhardt', -33.8836, 151.1566, 7],
  ['Annandale', -33.8812, 151.1706, 4],
  ['Glebe', -33.8791, 151.1866, 5],
  ['Ashfield', -33.8888, 151.1257, 7],
  ['Summer Hill', -33.8915, 151.1381, 4],
  ['Stanmore', -33.8945, 151.1645, 4],
  ['Tempe', -33.9227, 151.1616, 3],
  ['St Peters', -33.9112, 151.1806, 4],
  ['Redfern', -33.8928, 151.2041, 7],
  ['Surry Hills', -33.8861, 151.2111, 6],
  ['Alexandria', -33.9046, 151.1952, 5],
  ['Earlwood', -33.9248, 151.1262, 6],
  ['Canterbury', -33.9123, 151.1182, 5],
  ['Campsie', -33.9125, 151.1033, 7],
  ['Rockdale', -33.9524, 151.1373, 6],
  ['Arncliffe', -33.9363, 151.1471, 4],
  ['Balmain', -33.8589, 151.1793, 4],
  ['Drummoyne', -33.8526, 151.1546, 4],
  ['Five Dock', -33.8665, 151.1288, 4],
  ['Burwood', -33.8774, 151.1037, 6],
  ['Strathfield', -33.8731, 151.0939, 5],
  ['Bondi', -33.8915, 151.2767, 6],
  ['Randwick', -33.9137, 151.2416, 6],
  ['Maroubra', -33.9500, 151.2430, 5],
  ['Paddington', -33.8847, 151.2265, 4],
  ['Chatswood', -33.7969, 151.1803, 6],
  ['North Sydney', -33.8389, 151.2070, 5],
  ['Ryde', -33.8149, 151.1037, 5],
  ['Parramatta', -33.8150, 151.0011, 9],
  ['Bankstown', -33.9173, 151.0335, 8],
  ['Hurstville', -33.9671, 151.1021, 6],
  ['Sutherland', -34.0310, 151.0580, 5],
  ['Manly', -33.7969, 151.2840, 4],
  ['Liverpool', -33.9200, 150.9238, 7],
  ['Erskineville', -33.9020, 151.1860, 4],
  ['Waterloo', -33.9000, 151.2070, 5],
  ['Zetland', -33.9070, 151.2110, 4],
  ['Ultimo', -33.8790, 151.1970, 3],
  ['Pyrmont', -33.8700, 151.1940, 3],
  ['Darlinghurst', -33.8790, 151.2190, 4],
  ['Potts Point', -33.8700, 151.2250, 3],
  ['Kensington', -33.9050, 151.2220, 4],
  ['Woollahra', -33.8860, 151.2440, 3],
  ['Bondi Junction', -33.8930, 151.2500, 5],
  ['Rozelle', -33.8640, 151.1710, 3],
];

const WHAT: [string, Support[]][] = [
  ['Everyday support', ['house', 'personal']],
  ['Everyday support, social outings', ['house', 'community']],
  ['Everyday support, cooking', ['house']],
  ['Social outings, shopping', ['community']],
  ['Personal care, mealtimes', ['personal']],
  ['Wheelchair support, outings', ['wheelchair', 'community']],
  ['Personal care, wheelchair support', ['personal', 'wheelchair']],
  ['Help around the house, gardening', ['house']],
];
const PHOTOS = ['david', 'leila', 'luke', 'lily', 'omar', 'oliver', 'james', 'liam', 'omar-2', 'marrickville-worker'];
const LETTERS = 'ABCDEGHJKLMNPRSTW';

export function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Inside the map picture (MAP_IMAGE below), less a small margin so no one sits on the edge.
export const ON_MAP = (lat: number, lng: number) => lat < -33.862 && lat > -33.913 && lng > 151.136 && lng < 151.263;

export const CLIENTS: Client[] = (() => {
  const r = rng(7);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  const out: Client[] = [];
  for (const [suburb, lat, lng, n] of SUBURBS.filter(([, lat, lng]) => ON_MAP(lat, lng)))
    for (let i = 0; i < Math.round(n * 2.8); i++) {
      const [what, support] = pick(WHAT);
      out.push({
        id: out.length,
        initials: `${pick([...LETTERS])}.${pick([...LETTERS])}.`,
        suburb,
        lat: lat + (r() - 0.5) * 0.026,
        lng: lng + (r() - 0.5) * 0.03,
        hours: pick([2, 2, 3, 4, 4, 6, 8, 9]),
        days: r() < 0.68 ? 'Weekdays' : 'Weekends',
        what,
        support,
        photo: pick(PHOTOS),
      });
    }
  return out;
})();

export const money = (n: number) => `$${n.toFixed(2)}`;

/* ── Map ─────────────────────────────────────────────────────────────── */

/**
 * The map is one large flat image of Sydney that you drag around. To swap
 * the picture, replace `src` and set the latitude and longitude of its edges
 * (north/south/west/east) so the clients land on the right suburbs.
 */
export const MAP_IMAGE = {
  src: '/prototypes/day0/sydney-map-v2.png',
  width: 3050,
  height: 1636,
  // Fitted to Circular Quay, Hyde Park, Centennial Park and Sydney Park.
  north: -33.8598,
  south: -33.915,
  west: 151.1332,
  east: 151.2658,
};

const START_GROUPS = 3; // markers on the map when fully zoomed out
const MAX_GROUPS = 7; // and never more than this, however far you zoom in
/**
 * Deepest zoom, in screen px per image px. 0.8 keeps the picture sharp and
 * stops at roughly suburb-and-street level, so a client's exact home can't be
 * read off the map. The shallowest zoom is whatever still fills the box.
 */
const MAX_ZOOM = 0.8;

export interface LatLng {
  lat: number;
  lng: number;
}

/** Straight-line distance in km, good enough across a city. */
export const km = (a: LatLng, b: LatLng) => {
  const x = (b.lng - a.lng) * 111.32 * Math.cos(((a.lat + b.lat) / 2) * (Math.PI / 180));
  const y = (b.lat - a.lat) * 110.57;
  return Math.hypot(x, y);
};

const toImage = (p: LatLng) => ({
  x: ((p.lng - MAP_IMAGE.west) / (MAP_IMAGE.east - MAP_IMAGE.west)) * MAP_IMAGE.width,
  y: ((MAP_IMAGE.north - p.lat) / (MAP_IMAGE.north - MAP_IMAGE.south)) * MAP_IMAGE.height,
});
const toLatLng = (x: number, y: number): LatLng => ({
  lng: MAP_IMAGE.west + (x / MAP_IMAGE.width) * (MAP_IMAGE.east - MAP_IMAGE.west),
  lat: MAP_IMAGE.north - (y / MAP_IMAGE.height) * (MAP_IMAGE.north - MAP_IMAGE.south),
});

interface View {
  cx: number; // image px at the middle of the map
  cy: number;
  scale: number; // screen px per image px
}

export interface MapPin {
  id: string;
  lat: number;
  lng: number;
  label: string;
  /** Recommended: dark pin. Otherwise a light one. */
  strong?: boolean;
}

/**
 * The draggable Sydney map. By default it groups `clients` into numbered
 * circles (Day 0). Pass `pins` instead to show named pins (in-life), and
 * `ring` (km) to draw the search radius around home.
 */
export function ClientMap({
  clients,
  radius,
  onView,
  onOpen,
  className,
  pins,
  onPin,
  ring,
}: {
  clients: Client[];
  radius: number;
  onView: (inView: Client[], center: LatLng) => void;
  onOpen: (c: Client) => void;
  className?: string;
  pins?: MapPin[];
  onPin?: (id: string) => void;
  ring?: number;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 720, h: 300 });
  const home = toImage({ lat: HOME[0], lng: HOME[1] });
  const [view, setView] = useState<View>({ cx: home.x, cy: home.y, scale: 1 });
  const [animate, setAnimate] = useState(false);
  const drag = useRef<{ x: number; y: number; cx: number; cy: number; moved: boolean } | null>(null);

  // Smallest scale at which the image still covers the map box.
  const cover = Math.max(size.w / MAP_IMAGE.width, size.h / MAP_IMAGE.height);
  const clamp = useCallback(
    (v: View): View => {
      const scale = Math.min(Math.max(v.scale, cover), MAX_ZOOM);
      const hw = size.w / 2 / scale;
      const hh = size.h / 2 / scale;
      return { scale, cx: Math.min(Math.max(v.cx, hw), MAP_IMAGE.width - hw), cy: Math.min(Math.max(v.cy, hh), MAP_IMAGE.height - hh) };
    },
    [cover, size],
  );
  const settle = useRef<number | undefined>(undefined);
  const move = useCallback(
    (v: View, smooth = false) => {
      clearTimeout(settle.current);
      setAnimate(smooth);
      if (smooth) settle.current = window.setTimeout(() => setAnimate(false), 340);
      setView(clamp(v));
    },
    [clamp],
  );

  // Scroll or pinch on a trackpad to zoom. Native listener, so it can stop the page scrolling.
  const wheel = useRef<(e: WheelEvent) => void>(() => {});
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const on = (e: WheelEvent) => wheel.current(e);
    el.addEventListener('wheel', on, { passive: false });
    return () => el.removeEventListener('wheel', on);
  }, []);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Start fully zoomed out over home. After that, picking a radius zooms to it; a resize alone
  // (such as the page around the map changing height while you pan) keeps your view.
  const startRadius = useRef(radius);
  const placed = useRef<{ radius: number; measured: boolean } | null>(null);
  useEffect(() => {
    const measured = size.w !== 720 || size.h !== 300; // the first real measurement replaces the default size
    const last = placed.current;
    if (last && last.radius === radius && last.measured) {
      setView((v) => ({ ...v })); // re-clamp to the new size, stay where you are
      return;
    }
    placed.current = { radius, measured };
    const zoom = radius === startRadius.current ? 1 : (({ 5: 2, 10: 1.4, 15: 1.15, 20: 1 } as Record<number, number>)[radius] ?? 1);
    if (radius !== startRadius.current) startRadius.current = NaN;
    move({ cx: home.x, cy: home.y, scale: cover * zoom }, Boolean(last));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [radius, cover]);

  const v = clamp(view);
  const screen = (p: LatLng) => {
    const i = toImage(p);
    return { x: (i.x - v.cx) * v.scale + size.w / 2, y: (i.y - v.cy) * v.scale + size.h / 2 };
  };

  // The faint ring around each marker: the rough area its people live in.
  const areaRing = 90;
  const gap = 2 * areaRing + 44 + 12; // marker centres at least this far apart, so rings never touch

  // Visible clients, grouped into on-screen clusters.
  const { inView, clusters } = useMemo(() => {
    const pts: { c: Client; x: number; y: number }[] = [];
    for (const c of clients) {
      const p = screen(c);
      if (p.x < 0 || p.y < 0 || p.x > size.w || p.y > size.h) continue;
      pts.push({ c, ...p });
    }
    // Split what's on screen into k groups: cut the
    // longer side in two, again and again, so each marker covers an area.
    const split = (list: typeof pts, k: number): (typeof pts)[] => {
      if (k <= 1 || list.length < 2) return [list];
      const xs = list.map((p) => p.x);
      const ys = list.map((p) => p.y);
      const byX = Math.max(...xs) - Math.min(...xs) >= Math.max(...ys) - Math.min(...ys);
      const sorted = [...list].sort((a, b) => (byX ? a.x - b.x : a.y - b.y));
      const k1 = Math.floor(k / 2);
      const cut = Math.round((sorted.length * k1) / k);
      return [...split(sorted.slice(0, cut), k1), ...split(sorted.slice(cut), k - k1)];
    };
    // Fully zoomed out the map shows START_GROUPS markers; zooming in splits them apart, so each shows fewer people.
    const fit = Math.max(1, Math.floor((size.w * size.h) / (gap * gap))); // as many as fit without touching
    const k = Math.min(pts.length, MAX_GROUPS, fit, Math.max(1, Math.round(START_GROUPS * (v.scale / cover))));
    const groups = pts.length ? split(pts, k) : [];
    // Each marker sits at its group's middle, never on a client.
    const clampX = (x: number) => Math.min(Math.max(x, 36), size.w - 80); /* clear of the zoom buttons */
    const clampY = (y: number) => Math.min(Math.max(y, 36), size.h - 36);
    const clusters = groups.map((g) => ({
      list: g.map((p) => p.c),
      x: clampX(g.reduce((s, p) => s + p.x, 0) / g.length),
      y: clampY(g.reduce((s, p) => s + p.y, 0) / g.length),
    }));
    // Nudge markers apart until their area rings don't touch (or the map runs out of room).
    for (let pass = 0; pass < 40; pass++) {
      let moved = false;
      for (let i = 0; i < clusters.length; i++)
        for (let j = i + 1; j < clusters.length; j++) {
          const a = clusters[i];
          const b = clusters[j];
          const dx = b.x - a.x || 0.01;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy);
          if (d >= gap) continue;
          const push = (gap - d) / 2 / d;
          a.x = clampX(a.x - dx * push);
          a.y = clampY(a.y - dy * push);
          b.x = clampX(b.x + dx * push);
          b.y = clampY(b.y + dy * push);
          moved = true;
        }
      if (!moved) break;
    }
    return { inView: pts.map((p) => p.c), clusters };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clients, v.cx, v.cy, v.scale, size, cover, gap]);

  const center = toLatLng(v.cx, v.cy);
  useEffect(() => {
    // Report once the map settles, not on every pixel of a drag.
    const t = setTimeout(() => onView(inView, center), drag.current ? 120 : 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);

  const zoomAt = (factor: number, sx = size.w / 2, sy = size.h / 2) => {
    // Keep the point under (sx, sy) still while zooming.
    const ix = v.cx + (sx - size.w / 2) / v.scale;
    const iy = v.cy + (sy - size.h / 2) / v.scale;
    const scale = v.scale * factor;
    move({ scale, cx: ix - (sx - size.w / 2) / scale, cy: iy - (sy - size.h / 2) / scale }, true);
  };

  wheel.current = (e: WheelEvent) => {
    e.preventDefault();
    const r = box.current!.getBoundingClientRect();
    const factor = Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0025));
    const sx = e.clientX - r.left;
    const sy = e.clientY - r.top;
    const ix = v.cx + (sx - size.w / 2) / v.scale;
    const iy = v.cy + (sy - size.h / 2) / v.scale;
    const scale = v.scale * factor;
    move({ scale, cx: ix - (sx - size.w / 2) / scale, cy: iy - (sy - size.h / 2) / scale });
  };
  const atMax = v.scale >= MAX_ZOOM - 1e-3;
  const atMin = v.scale <= cover + 1e-3;

  const homeOnScreen = screen({ lat: HOME[0], lng: HOME[1] });
  const midLat = (MAP_IMAGE.north + MAP_IMAGE.south) / 2;
  const pxPerKm = MAP_IMAGE.width / km({ lat: midLat, lng: MAP_IMAGE.west }, { lat: midLat, lng: MAP_IMAGE.east });

  return (
    <div
      ref={box}
      className={className ? `d0-map ${className}` : 'd0-map'}
      data-dragging={drag.current?.moved || undefined}
      role="application"
      aria-label="Map of clients near Marrickville, Sydney. Drag to move, scroll or use the zoom buttons to zoom, or use the arrow keys."
      tabIndex={0}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest('button')) return;
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        drag.current = { x: e.clientX, y: e.clientY, cx: v.cx, cy: v.cy, moved: false };
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        const dx = e.clientX - d.x;
        const dy = e.clientY - d.y;
        if (Math.abs(dx) + Math.abs(dy) > 3) d.moved = true;
        move({ scale: v.scale, cx: d.cx - dx / v.scale, cy: d.cy - dy / v.scale });
      }}
      onPointerUp={() => {
        drag.current = null;
        onView(inView, center);
      }}
      onDoubleClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        zoomAt(1.6, e.clientX - r.left, e.clientY - r.top);
      }}
      onKeyDown={(e) => {
        const step = 80 / v.scale;
        const k: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
        if (k[e.key]) {
          e.preventDefault();
          move({ scale: v.scale, cx: v.cx + k[e.key][0], cy: v.cy + k[e.key][1] }, true);
        }
        if (e.key === '+' || e.key === '=') zoomAt(1.5);
        if (e.key === '-') zoomAt(1 / 1.5);
      }}
    >
      <img
        src={MAP_IMAGE.src}
        alt=""
        draggable={false}
        className="d0-map-img"
        data-animate={animate || undefined}
        style={{ width: MAP_IMAGE.width, height: MAP_IMAGE.height, transform: `translate(${size.w / 2 - v.cx * v.scale}px, ${size.h / 2 - v.cy * v.scale}px) scale(${v.scale})` }}
        onLoad={() => setView((x) => ({ ...x }))}
      />
      {ring && (
        <span
          className="d0-ring"
          data-animate={animate || undefined}
          style={{ left: homeOnScreen.x, top: homeOnScreen.y, width: ring * 2 * pxPerKm * v.scale, height: ring * 2 * pxPerKm * v.scale }}
        />
      )}
      <span className="d0-home" data-animate={animate || undefined} style={{ left: homeOnScreen.x, top: homeOnScreen.y }} />
      {!animate &&
        pins?.map((p) => {
          const at = screen(p);
          return (
            <button
              key={p.id}
              type="button"
              className="d0-pin ds-focus-ring"
              data-strong={p.strong || undefined}
              style={{ left: at.x, top: at.y }}
              onClick={() => onPin?.(p.id)}
            >
              <span className="d0-pin-dot" />
              {p.label}
            </button>
          );
        })}
      {!pins &&
        !drag.current?.moved &&
        !animate &&
        clusters.map(({ list, x, y }) => {
          const n = list.length;
          const size = n > 1 ? 'sm' : 'xs'; // one size for every group, as before
          return (
            <button
              key={list[0].id}
              type="button"
              className="d0-cluster ds-focus-ring"
              data-size={size}
              style={{ left: x, top: y, '--ring': `${areaRing}px` } as React.CSSProperties}
              aria-label={n === 1 ? `${list[0].initials} in ${list[0].suburb}` : `${n} clients near ${list[0].suburb}. Zoom in`}
              onClick={() => {
                if (n === 1 || v.scale >= MAX_ZOOM * 0.8) onOpen(list[0]);
                else zoomAt(2, x, y);
              }}
            >
              {n}
            </button>
          );
        })}
      {pins && (
        <div className="d0-map-legend" aria-hidden>
          <span>
            <i /> Recommended connections
          </span>
          <span>
            <i data-light /> Other clients nearby
          </span>
        </div>
      )}
      <div className="d0-zoom">
        <button type="button" className="ds-focus-ring" aria-label="Zoom in" disabled={atMax} onClick={() => zoomAt(1.5)}>
          +
        </button>
        <button type="button" className="ds-focus-ring" aria-label="Zoom out" disabled={atMin} onClick={() => zoomAt(1 / 1.5)}>
          −
        </button>
      </div>
    </div>
  );
}

/* ── Explore section ─────────────────────────────────────────────────── */

function ClientCard({ c, onOpen }: { c: Client; onOpen: () => void }) {
  return (
    <button type="button" className="d0-client ds-focus-ring" onClick={onOpen} aria-label={`Preview ${c.initials} in ${c.suburb}, earn up to ${money(c.hours * RATE)} a week`}>
      <span className="d0-thumb">
        <img src={`${PEOPLE}${c.photo}.png`} alt="" />
        <span className="d0-lock">
          <I.lockCheck size={16} />
        </span>
      </span>
      <span className="d0-client-text">
        <span className="d0-client-top">
          <span className="d0-client-name">{c.initials}</span>
          <span className="d0-earn">Earn up to {money(c.hours * RATE)}/wk</span>
        </span>
        <span className="d0-client-line">{c.what}</span>
        <span className="d0-client-line">
          {c.hours} hrs/wk · {c.days}
        </span>
      </span>
    </button>
  );
}

export function Explore({ onOpen }: { onOpen: (c: Client) => void }) {
  const [radius, setRadius] = useState(10);
  const [where, setWhere] = useState('Marrickville');
  const [types, setTypes] = useState<Support[]>(SUPPORT.map((s) => s.id));
  const [view, setView] = useState<{ list: Client[]; center: LatLng | null }>({ list: [], center: null });
  const clients = useMemo(() => CLIENTS.filter((c) => c.support.some((s) => types.includes(s)) && km(HOME_LL, c) <= radius), [types, radius]);
  const onView = useCallback((list: Client[], center: LatLng) => setView({ list, center }), []);
  const nearest = useMemo(() => {
    const c = view.center;
    if (!c) return [];
    return [...view.list].sort((a, b) => km(c, a) - km(c, b)).slice(0, 6);
  }, [view]);
  const toggle = (id: Support) => setTypes((t) => (t.includes(id) ? (t.length > 1 ? t.filter((x) => x !== id) : t) : [...t, id]));

  return (
    <div className="d0-explore-wrap" data-tour="explore">
      <div className="d0-match">
        <h2 className="d0-match-title" aria-live="polite">
          {view.list.length} {view.list.length === 1 ? 'client' : 'clients'} ready to match
        </h2>
        <p className="d0-match-sub">We’ve pre-selected filters based on what you’ve told us.</p>
      </div>
      <section className="d0-card d0-explore" aria-labelledby="explore-title">
        <h3 id="explore-title" className="d0-card-title">
          Explore
        </h3>
        <div className="d0-filters" role="group" aria-label="Map filters">
          <Input size="sm" className="d0-filter-location" aria-label="Location" value={where} onChange={(e) => setWhere(e.target.value)} placeholder="Suburb or postcode" />
          <SegmentedControl size="sm" aria-label="Radius" value={String(radius)} onValueChange={(v) => setRadius(Number(v))} items={['5', '10', '15', '20'].map((v) => ({ value: v, label: `${v}km` }))} />
            <Popover.Root>
              <Popover.Trigger render={<Button variant="secondary" size="sm" />}>
                {types.length} {types.length === 1 ? 'support' : 'supports'} offered
                <ChevronDownIcon />
              </Popover.Trigger>
              <Popover.Content align="start" className="d0-support-popover">
                <Popover.Title>Support you can offer</Popover.Title>
                <Popover.Description>Clients who need these show on the map.</Popover.Description>
                <PillGroup aria-label="Support you can offer" className="d0-support-pills">
                  {SUPPORT.map((s) => {
                    const Icon = I[s.icon];
                    return (
                      <Pill key={s.id} icon={<Icon size={16} />} pressed={types.includes(s.id)} onPressedChange={() => toggle(s.id)}>
                        {s.label}
                      </Pill>
                    );
                  })}
                </PillGroup>
              </Popover.Content>
            </Popover.Root>
        </div>
        <ClientMap clients={clients} radius={radius} onView={onView} onOpen={onOpen} />
        {nearest.length ? (
          <ul className="d0-clients" aria-label="Clients nearest the middle of the map">
            {nearest.map((c) => (
              <li key={c.id}>
                <ClientCard c={c} onOpen={() => onOpen(c)} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState description="No clients in this part of the map. Drag the map or zoom out to see more." />
        )}
        <Callout size="sm" tone="neutral" className="d0-insight" title="High demand for drivers in Marrickville" description="Workers with a driver's licence book 40% more jobs here." action={<ActionLink>Learn more</ActionLink>} />
      </section>
    </div>
  );
}
