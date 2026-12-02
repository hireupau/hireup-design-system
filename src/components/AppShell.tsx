import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import { cx } from '../lib/cx';
import './AppShell.base.css';

export interface AppShellProps extends ComponentProps<'div'> {
  /** The `NavRail`. Fixed to the top left. */
  nav: ReactNode;
  /** A `SidePanel`, or nothing. While one is open, the page moves from centred to beside the nav so both fit. */
  panel?: ReactNode;
  /** A floating button fixed to the bottom right, such as help. */
  fab?: ReactNode;
  /** The page content: a column about 768px wide. */
  children?: ReactNode;
  /** `page` (default): a centred column. `wide`: a wider column, for a list beside a map. `full`: the whole height and width, no page padding, for a split view such as Messages. */
  layout?: 'page' | 'wide' | 'full';
}

/** How long the panel takes to slide in or out. Matches `--duration-slow` in tokens.css. */
const PANEL_MS = 420;

/**
 * The app frame: nav rail on the left, the page in a centred column, and an optional side panel on the right.
 * The panel slides in when it opens and out when it closes, while the page glides across to make room.
 * Swapping one panel for another keeps the panel in place and fades the new content in.
 */
export function AppShell({ nav, panel, fab, children, layout = 'page', className, ...props }: AppShellProps) {
  const hasPanel = Boolean(panel);
  const last = useRef<ReactNode>(null);
  if (panel) last.current = panel;

  // Track open/close transitions during render, so the first frame is already right.
  const [was, setWas] = useState(hasPanel);
  const [phase, setPhase] = useState<'idle' | 'entering' | 'leaving'>('idle');
  if (was !== hasPanel) {
    setWas(hasPanel);
    setPhase(hasPanel ? 'entering' : 'leaving');
  }
  useEffect(() => {
    if (phase === 'idle') return;
    const t = setTimeout(() => setPhase('idle'), PANEL_MS);
    return () => clearTimeout(t);
  }, [phase]);

  const shown = panel || (phase === 'leaving' ? last.current : null);
  return (
    <div {...props} data-layout={layout} data-panel={hasPanel || undefined} className={cx('ds-app-shell', className)}>
      <div className="ds-app-shell-nav">{nav}</div>
      <main className="ds-app-shell-main">{children}</main>
      {shown && (
        <div className="ds-app-shell-panel" data-entering={phase === 'entering' || undefined} data-leaving={(!hasPanel && phase === 'leaving') || undefined} inert={!hasPanel || undefined}>
          {shown}
        </div>
      )}
      {fab && <div className="ds-app-shell-fab">{fab}</div>}
    </div>
  );
}
