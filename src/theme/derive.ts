/*
 * Theme derivation: a handful of design choices → every visual token.
 *
 * Shared by the theme sheet (live preview in the browser) and
 * scripts/theme.mjs (writes tokens.css). Plain, erasable TypeScript so Node
 * can run it directly.
 *
 * Colors are worked in OKLCH so "lighter" and "darker" stay perceptually
 * even across hues. Tokens not derived here (spacing, z-index, motion,
 * weights, line heights) stay as tokens.css has them.
 */

export type Density = 'compact' | 'default' | 'comfortable';
export type ShadowStrength = 'none' | 'subtle' | 'strong';

export interface ThemeChoices {
  /** Brand color: primary buttons, selection, focus. */
  accent: string;
  /** Tint for grays: its hue and (capped) chroma color every neutral. */
  neutral: string;
  danger: string;
  success: string;
  warning: string;
  /** CSS font stack for all UI text. */
  fontSans: string;
  /** CSS font stack for headings (display, page, section and dialog titles). Defaults to fontSans. */
  fontHeading?: string;
  fontMono: string;
  /** Body text size in px; the type scale is built around it. */
  fontSize: number;
  /** Corner radius of buttons and inputs in px; small and large radii follow. */
  radius: number;
  density: Density;
  shadow: ShadowStrength;
}

export interface Theme {
  choices: ThemeChoices;
  /** Hand-tuned tokens that win over derived values: name → { light, dark? }. */
  overrides: Record<string, { light: string; dark?: string }>;
}

export type TokenSet = { light: Record<string, string>; dark: Record<string, string> };

/* ── OKLCH ───────────────────────────────────────────────────────────── */

type Oklch = { l: number; c: number; h: number };

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const fromLinear = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

function hexToRgb(hex: string): [number, number, number] {
  let h = hex.trim().replace('#', '');
  if (h.length === 3) h = [...h].map((x) => x + x).join('');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number];
}

export function toOklch(hex: string): Oklch {
  const [r, g, b] = hexToRgb(hex).map(toLinear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { l: L, c: Math.hypot(A, B), h: (Math.atan2(B, A) * 180) / Math.PI };
}

function oklchToLinear({ l: L, c, h }: Oklch): [number, number, number] {
  const A = c * Math.cos((h * Math.PI) / 180);
  const B = c * Math.sin((h * Math.PI) / 180);
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

const inGamut = (rgb: number[]) => rgb.every((v) => v >= -0.0001 && v <= 1.0001);

/** OKLCH → hex, lowering chroma until the color fits in sRGB. */
export function toHex(color: Oklch): string {
  const target = { ...color, l: Math.min(1, Math.max(0, color.l)), c: Math.max(0, color.c) };
  let rgb = oklchToLinear(target);
  if (!inGamut(rgb)) {
    let lo = 0;
    let hi = target.c;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (inGamut(oklchToLinear({ ...target, c: mid }))) lo = mid;
      else hi = mid;
    }
    rgb = oklchToLinear({ ...target, c: lo });
  }
  return '#' + rgb.map((v) => Math.round(fromLinear(Math.min(1, Math.max(0, v))) * 255).toString(16).padStart(2, '0')).join('');
}

function luminance(hex: string) {
  const [r, g, b] = hexToRgb(hex).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

/* ── Derivation ──────────────────────────────────────────────────────── */

const at = (base: Oklch, l: number, c = base.c) => toHex({ ...base, l, c });

/** Text color for a fill: white when it reads at 4.5:1, else a deep shade of the fill's hue. */
function onColor(fill: string, base: Oklch) {
  return contrast(fill, '#ffffff') >= 4.5 ? '#ffffff' : at(base, 0.2, Math.min(base.c, 0.08));
}

function neutrals(seed: Oklch) {
  // Grays carry the seed's hue at a whisper of chroma.
  const n = { ...seed, c: Math.min(seed.c, 0.008) };
  return {
    light: {
      'color-bg': at(n, 0.985, n.c * 0.6),
      'color-surface': at(n, 1, 0),
      'color-surface-sunken': at(n, 0.965),
      'color-surface-hover': at(n, 0.948),
      'color-surface-active': at(n, 0.918),
      'color-border': at(n, 0.912),
      'color-border-strong': at(n, 0.845),
      'color-text': at(n, 0.235),
      'color-text-muted': at(n, 0.47),
      'color-text-subtle': at(n, 0.635),
      'color-text-disabled': at(n, 0.775),
    },
    dark: {
      'color-bg': at(n, 0.185),
      'color-surface': at(n, 0.225),
      'color-surface-sunken': at(n, 0.165),
      'color-surface-hover': at(n, 0.265),
      'color-surface-active': at(n, 0.3),
      'color-border': at(n, 0.3),
      'color-border-strong': at(n, 0.385),
      'color-text': at(n, 0.958),
      'color-text-muted': at(n, 0.745),
      'color-text-subtle': at(n, 0.585),
      'color-text-disabled': at(n, 0.425),
    },
  };
}

function accent(seedHex: string) {
  const s = toOklch(seedHex);
  const lightFill = seedHex.toLowerCase();
  const dark = { ...s, l: Math.max(s.l, 0.7), c: Math.min(s.c, 0.16) };
  const darkFill = toHex(dark);
  return {
    light: {
      'color-accent': lightFill,
      'color-accent-hover': at(s, s.l - 0.05),
      'color-accent-active': at(s, s.l - 0.1),
      'color-accent-text': onColor(lightFill, s),
      'color-accent-subtle': at(s, 0.965, Math.min(s.c, 0.03)),
      'color-accent-subtle-text': at(s, Math.min(s.l - 0.1, 0.45)),
    },
    dark: {
      'color-accent': darkFill,
      'color-accent-hover': at(dark, dark.l + 0.05),
      'color-accent-active': at(dark, dark.l + 0.1),
      'color-accent-text': contrast(darkFill, '#ffffff') >= 4.5 ? '#ffffff' : at(s, 0.2, Math.min(s.c, 0.1)),
      'color-accent-subtle': at(s, 0.29, Math.min(s.c, 0.07)),
      'color-accent-subtle-text': at(s, 0.85, Math.min(s.c, 0.1)),
    },
  };
}

function status(name: 'danger' | 'success' | 'warning', seedHex: string) {
  const s = toOklch(seedHex);
  const fill = seedHex.toLowerCase();
  const dark = { ...s, l: Math.max(s.l, 0.74), c: Math.min(s.c, 0.16) };
  const light: Record<string, string> = {
    [`color-${name}`]: fill,
    [`color-${name}-subtle`]: at(s, 0.965, Math.min(s.c, 0.03)),
  };
  const darkSet: Record<string, string> = {
    [`color-${name}`]: toHex(dark),
    [`color-${name}-subtle`]: at(s, 0.27, Math.min(s.c, 0.05)),
  };
  if (name === 'danger') {
    light['color-danger-hover'] = at(s, s.l - 0.07);
    light['color-danger-text'] = onColor(fill, s);
    darkSet['color-danger-hover'] = at(dark, dark.l + 0.05);
    darkSet['color-danger-text'] = at(s, 0.2, Math.min(s.c, 0.08));
  }
  return { light, dark: darkSet };
}

const rem = (px: number) => `${+(px / 16).toFixed(4)}rem`;

const CONTROL_HEIGHTS: Record<Density, [number, number, number]> = {
  compact: [24, 32, 40],
  default: [28, 36, 44],
  comfortable: [32, 40, 48],
};

function shadows(strength: ShadowStrength, ink: string) {
  if (strength === 'none') {
    return { light: { 'shadow-sm': 'none', 'shadow-md': 'none', 'shadow-lg': 'none' }, dark: { 'shadow-sm': 'none', 'shadow-md': 'none', 'shadow-lg': 'none' } };
  }
  const k = strength === 'strong' ? 2 : 1;
  const [r, g, b] = hexToRgb(ink).map((v) => Math.round(v * 255));
  const tint = (a: number) => `rgb(${r} ${g} ${b} / ${+(a * k).toFixed(3)})`;
  const black = (a: number) => `rgb(0 0 0 / ${+Math.min(0.9, a * k).toFixed(3)})`;
  const set = (c: (a: number) => string, base: [number, number, number, number, number]) => ({
    'shadow-sm': `0 1px 2px ${c(base[0])}`,
    'shadow-md': `0 4px ${12 * k}px ${c(base[1])}, 0 1px 3px ${c(base[2])}`,
    'shadow-lg': `0 16px ${40 * k}px ${c(base[3])}, 0 2px 6px ${c(base[4])}`,
  });
  return { light: set(tint, [0.06, 0.08, 0.06, 0.14, 0.06]), dark: set(black, [0.4, 0.4, 0.3, 0.55, 0.3]) };
}

/** Every derived token for both themes, before overrides. */
export function derive(c: ThemeChoices): TokenSet {
  const n = neutrals(toOklch(c.neutral));
  const a = accent(c.accent);
  const parts = [n, a, status('danger', c.danger), status('success', c.success), status('warning', c.warning)];

  const light: Record<string, string> = {};
  const dark: Record<string, string> = {};
  for (const p of parts) {
    Object.assign(light, p.light);
    Object.assign(dark, p.dark);
  }

  const ink = n.light['color-text'];
  const [ir, ig, ib] = hexToRgb(ink).map((v) => Math.round(v * 255));
  light['color-overlay'] = `rgb(${ir} ${ig} ${ib} / 0.4)`;
  dark['color-overlay'] = 'rgb(0 0 0 / 0.6)';

  const sh = shadows(c.shadow, ink);
  Object.assign(light, sh.light);
  Object.assign(dark, sh.dark);

  const b = c.fontSize;
  const shared: Record<string, string> = {
    'font-sans': c.fontSans,
    'font-heading': c.fontHeading ?? c.fontSans,
    'font-mono': c.fontMono,
    'text-3xs': rem(b - 4),
    'text-2xs': rem(b - 3),
    'text-xs': rem(b - 2),
    'text-sm': rem(b),
    'text-md': rem(b + 2),
    'text-lg': rem(b + 4),
    'text-xl': rem(Math.round(b * 1.715)),
    'text-2xl': rem(Math.round(b * 2.286)),
    'text-3xl': rem(Math.round(b * 3.715)),
    'radius-sm': `${Math.round(c.radius * 0.66)}px`,
    'radius-md': `${c.radius}px`,
    'radius-lg': `${Math.round(c.radius * 1.66)}px`,
  };
  const [hs, hm, hl] = CONTROL_HEIGHTS[c.density];
  shared['control-height-sm'] = rem(hs);
  shared['control-height-md'] = rem(hm);
  shared['control-height-lg'] = rem(hl);

  Object.assign(light, shared);
  Object.assign(dark, shared);
  return { light, dark };
}

/** Derived tokens with the theme's hand-tuned overrides applied. */
export function resolveTheme(theme: Theme): TokenSet {
  const t = derive(theme.choices);
  for (const [name, o] of Object.entries(theme.overrides ?? {})) {
    // A light-only override also covers dark when the token has one value for both themes.
    const unthemed = t.light[name] === t.dark[name];
    t.light[name] = o.light;
    if (o.dark !== undefined) t.dark[name] = o.dark;
    else if (unthemed) t.dark[name] = o.light;
  }
  return t;
}

/** Inline style that applies a token set to one element (used by previews). */
export function asStyle(tokens: Record<string, string>): Record<string, string> {
  return Object.fromEntries(Object.entries(tokens).map(([k, v]) => [`--${k}`, v]));
}
