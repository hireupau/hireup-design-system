/*
 * Theme sheet: the compact artboard a designer uses to make the big visual
 * decisions. A dozen choices on the left; the right shows them applied to
 * the main components, light and dark, using the same derivation that
 * writes tokens.css.
 *
 * In the design file, the frame is named "Theme". Each choice is a group named
 * "theme/<key>" holding a "value" text layer (and a "chip" for colors).
 *
 * Add ?edit for live controls; Save writes src/theme/theme.json and
 * regenerates tokens.css through the dev server.
 */
import { StrictMode, useMemo, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Avatar, Button, Checkbox, Field, Input, Radio, RadioGroup, Select, Switch, Tabs } from '../index';
import { CheckIcon, XIcon } from '../components/icons';
import { asStyle, resolveTheme, type Density, type ShadowStrength, type Theme, type ThemeChoices } from '../theme/derive';
import saved from '../theme/theme.json';
import './sheet.css';
import './theme-sheet.css';

const editing = new URLSearchParams(location.search).has('edit');
const initial = saved as Theme;

const FONT_PRESETS: Record<string, string> = {
  System: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  Inter: "Inter, ui-sans-serif, system-ui, sans-serif",
  'IBM Plex Sans': "'IBM Plex Sans', ui-sans-serif, system-ui, sans-serif",
  Georgia: "Georgia, 'Times New Roman', serif",
};

/* ── Choice rows ─────────────────────────────────────────────────────── */

function Choice({ id, label, hint, chip, value, control }: { id: string; label: string; hint?: string; chip?: ReactNode; value: string; control?: ReactNode }) {
  return (
    <div className="theme-choice" data-paper-layer={`theme/${id}`}>
      <div className="theme-choice-text">
        <div className="theme-choice-label">{label}</div>
        {hint && <div className="theme-choice-hint">{hint}</div>}
      </div>
      {chip}
      <div className="theme-choice-value" data-paper-layer="value">
        {value}
      </div>
      {editing && control && <div className="theme-choice-control">{control}</div>}
    </div>
  );
}

function ColorChoice({ id, label, hint, choices, set }: { id: keyof ThemeChoices; label: string; hint?: string; choices: ThemeChoices; set: (p: Partial<ThemeChoices>) => void }) {
  const value = String(choices[id]);
  return (
    <Choice
      id={id}
      label={label}
      hint={hint}
      value={value}
      chip={
        editing ? (
          // In edit mode the chip itself opens the color picker.
          <label className="theme-chip theme-chip-edit" data-paper-layer="chip" style={{ background: value }}>
            <input type="color" value={value} onChange={(e) => set({ [id]: e.target.value })} aria-label={label} />
          </label>
        ) : (
          <div className="theme-chip" data-paper-layer="chip" style={{ background: value }} />
        )
      }
    />
  );
}

function Segmented<T extends string>({ options, value, onChange, label }: { options: T[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div className="theme-segmented" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o} type="button" role="radio" aria-checked={o === value} data-on={o === value || undefined} onClick={() => onChange(o)}>
          {o}
        </button>
      ))}
    </div>
  );
}

/* ── Preview: the main components under one theme ────────────────────── */

const fruit = [
  { label: 'Weekly', value: 'weekly' },
  { label: 'Monthly', value: 'monthly' },
];

function Preview({ mode, tokens }: { mode: 'light' | 'dark'; tokens: Record<string, string> }) {
  return (
    <section className="theme-preview" data-paper-layer={`preview/${mode}`} style={asStyle(tokens)}>
      <div className="theme-preview-label">{mode === 'light' ? 'Light' : 'Dark'}</div>
      <div className="theme-app">
        <header className="theme-app-header">
          <div>
            <h2>Project settings</h2>
            <p>Manage how your team works in this project.</p>
          </div>
          <Avatar fallback="EC" />
        </header>
        <Tabs.Root defaultValue="general">
          <Tabs.List>
            <Tabs.Tab value="general">General</Tabs.Tab>
            <Tabs.Tab value="members">Members</Tabs.Tab>
            <Tabs.Tab value="billing">Billing</Tabs.Tab>
          </Tabs.List>
        </Tabs.Root>
        <div className="theme-app-grid">
          <Field.Root>
            <Field.Label>Project name</Field.Label>
            <Input defaultValue="Aurora" />
            <Field.Description>Shown to everyone on the team.</Field.Description>
          </Field.Root>
          <Field.Root>
            <Field.Label>Email</Field.Label>
            <Input placeholder="you@example.com" className="is-focus" />
          </Field.Root>
          <Select items={fruit} label="Digest" defaultValue="weekly" />
          <Field.Root invalid>
            <Field.Label>Slug</Field.Label>
            <Input defaultValue="aurora!" />
            <Field.Error match>Use letters, numbers and dashes.</Field.Error>
          </Field.Root>
        </div>
        <div className="theme-app-row">
          <Checkbox defaultChecked>Email updates</Checkbox>
          <Switch defaultChecked>Notifications</Switch>
          <RadioGroup defaultValue="a" className="theme-inline-radios">
            <Radio value="a">Public</Radio>
            <Radio value="b">Private</Radio>
          </RadioGroup>
        </div>
        <div className="theme-app-row theme-app-buttons">
          <Button variant="primary">Save changes</Button>
          <Button>Cancel</Button>
          <Button variant="ghost">Preview</Button>
          <Button variant="danger">Delete</Button>
          <Button disabled>Disabled</Button>
        </div>
        <div className="theme-app-row theme-app-floating">
          <div className="ds-popup ds-menu theme-static">
            <div className="ds-list-item">Rename</div>
            <div className="ds-list-item" data-highlighted="">
              Duplicate
            </div>
            <div className="ds-list-separator" />
            <div className="ds-list-item">Archive</div>
          </div>
          <div className="theme-floating-col">
            <div className="ds-toast is-static" data-type="success">
              <div className="ds-toast-content">
                <div className="ds-toast-text">
                  <p className="ds-toast-title">Saved</p>
                  <p className="ds-toast-description">Your changes are live.</p>
                </div>
                <button className="ds-toast-close" aria-label="Dismiss">
                  <XIcon />
                </button>
              </div>
            </div>
            <div className="ds-popup ds-tooltip theme-static theme-tooltip">Copy link</div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Page ────────────────────────────────────────────────────────────── */

function ThemeSheet() {
  const [choices, setChoices] = useState<ThemeChoices>(initial.choices);
  const [overrides, setOverrides] = useState(initial.overrides ?? {});
  const [dropped, setDropped] = useState<string[]>([]);
  const [status, setStatus] = useState('');
  const set = (p: Partial<ThemeChoices>) => setChoices((c) => ({ ...c, ...p }));

  const tokens = useMemo(() => resolveTheme({ choices, overrides }), [choices, overrides]);
  const fontName = Object.entries(FONT_PRESETS).find(([, v]) => v === choices.fontSans)?.[0] ?? choices.fontSans.split(',')[0].replace(/'/g, '');
  const dirty = JSON.stringify(choices) !== JSON.stringify(initial.choices) || dropped.length > 0;

  async function save() {
    setStatus('Saving…');
    const res = await fetch('/__theme', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ choices, drop: dropped }) });
    setStatus(res.ok ? (await res.text()) || 'Saved. Run /sync code to push it to the design file and claude.ai.' : `Save failed: ${await res.text()}`);
  }

  function dropOverride(name: string) {
    setDropped((d) => [...d, name]);
    setOverrides(({ [name]: _, ...rest }) => rest);
  }

  return (
    <main className="theme-sheet" data-paper-frame="Theme" style={asStyle(tokens.light)}>
      <aside className="theme-choices">
        <header>
          <h1>Theme</h1>
          <p>Set these and every component follows. Fine-tune individual tokens later on the full sticker sheet.</p>
        </header>

        <div className="theme-group-title">Color</div>
        <ColorChoice id="accent" label="Accent" hint="Primary actions, selection, focus" choices={choices} set={set} />
        <ColorChoice id="neutral" label="Neutral tint" hint="Hue of every gray" choices={choices} set={set} />
        <ColorChoice id="danger" label="Danger" choices={choices} set={set} />
        <ColorChoice id="success" label="Success" choices={choices} set={set} />
        <ColorChoice id="warning" label="Warning" choices={choices} set={set} />

        <div className="theme-group-title">Type</div>
        <Choice
          id="fontSans"
          label="Font"
          value={fontName}
          chip={<div className="theme-font-sample" style={{ fontFamily: choices.fontSans }}>Aa</div>}
          control={
            <select value={Object.values(FONT_PRESETS).includes(choices.fontSans) ? choices.fontSans : ''} onChange={(e) => e.target.value && set({ fontSans: e.target.value })} aria-label="Font">
              <option value="">Custom…</option>
              {Object.entries(FONT_PRESETS).map(([name, stack]) => (
                <option key={name} value={stack}>
                  {name}
                </option>
              ))}
            </select>
          }
        />
        <Choice
          id="fontHeading"
          label="Heading font"
          hint="Display, page, section and dialog titles"
          value={(choices.fontHeading ?? choices.fontSans).split(',')[0].replace(/'/g, '')}
          chip={<div className="theme-font-sample" style={{ fontFamily: choices.fontHeading ?? choices.fontSans }}>Aa</div>}
          control={
            <input
              type="text"
              defaultValue={(choices.fontHeading ?? choices.fontSans).split(',')[0].replace(/'/g, '')}
              onChange={(e) => e.target.value.trim() && set({ fontHeading: `'${e.target.value.trim()}', Georgia, 'Times New Roman', serif` })}
              aria-label="Heading font"
            />
          }
        />
        <Choice
          id="fontSize"
          label="Base size"
          hint="Body text; the scale follows"
          value={`${choices.fontSize}px`}
          control={<input type="range" min={12} max={18} value={choices.fontSize} onChange={(e) => set({ fontSize: +e.target.value })} aria-label="Base size" />}
        />

        <div className="theme-group-title">Shape</div>
        <Choice
          id="radius"
          label="Corner radius"
          hint="Buttons and inputs; others scale"
          value={`${choices.radius}px`}
          chip={<div className="theme-radius-demo" style={{ borderRadius: `${choices.radius}px` }} />}
          control={<input type="range" min={0} max={20} value={choices.radius} onChange={(e) => set({ radius: +e.target.value })} aria-label="Corner radius" />}
        />
        <Choice
          id="density"
          label="Density"
          hint="Control heights"
          value={choices.density}
          control={<Segmented label="Density" options={['compact', 'default', 'comfortable'] as Density[]} value={choices.density} onChange={(density) => set({ density })} />}
        />
        <Choice
          id="shadow"
          label="Shadows"
          value={choices.shadow}
          control={<Segmented label="Shadows" options={['none', 'subtle', 'strong'] as ShadowStrength[]} value={choices.shadow} onChange={(shadow) => set({ shadow })} />}
        />

        {Object.keys(overrides).length > 0 && (
          <div className="theme-overrides">
            <div className="theme-group-title">Hand-tuned tokens</div>
            <p>These keep their own values whatever you choose above.</p>
            {Object.keys(overrides).map((name) => (
              <div key={name} className="theme-override">
                <code>--{name}</code>
                {editing && (
                  <button type="button" onClick={() => dropOverride(name)} aria-label={`Use the derived value for --${name}`}>
                    Reset
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {editing && (
          <div className="theme-actions">
            <Button variant="primary" disabled={!dirty} onClick={save}>
              Save theme
            </Button>
            <Button
              variant="ghost"
              disabled={!dirty}
              onClick={() => {
                setChoices(initial.choices);
                setOverrides(initial.overrides ?? {});
                setDropped([]);
              }}
            >
              Reset
            </Button>
            {status && (
              <p className="theme-status">
                {status.startsWith('Saved') && <CheckIcon />} {status}
              </p>
            )}
          </div>
        )}
      </aside>

      <div className="theme-previews">
        <Preview mode="light" tokens={tokens.light} />
        <Preview mode="dark" tokens={tokens.dark} />
      </div>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeSheet />
  </StrictMode>,
);
