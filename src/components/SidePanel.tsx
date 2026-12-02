import { useEffect, useRef, type ComponentProps, type ReactNode } from 'react';
import { cx } from '../lib/cx';
import { CloseButton } from './CloseButton';
import './SidePanel.base.css';

export interface SidePanelProps extends Omit<ComponentProps<'aside'>, 'title'> {
  /** Names the panel for screen readers: "Booking details". */
  label: string;
  /** Called by the close button and the Escape key. Leave it out for a panel that always shows, such as a profile summary: that panel scrolls with the page instead of on its own. */
  onClose?: () => void;
  /** The panel's sections, usually `SidePanel.Section`s. */
  children?: ReactNode;
}

function Root({ label, onClose, children, className, ...props }: SidePanelProps) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!onClose) return;
    const previous = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      previous?.focus?.();
    };
  }, [onClose]);
  return (
    <aside {...props} ref={ref} tabIndex={-1} aria-label={label} data-persistent={onClose ? undefined : ''} className={cx('ds-side-panel', className)}>
      {onClose && (
        <div className="ds-side-panel-bar">
          <CloseButton className="ds-side-panel-close" onClick={onClose} />
        </div>
      )}
      {children}
    </aside>
  );
}

export interface SidePanelSectionProps extends Omit<ComponentProps<'section'>, 'title'> {
  /** The section heading, in the `title` style (18px medium). */
  title?: ReactNode;
  /** A `Tag` above the title, such as "Private" or "Shared with team". */
  tag?: ReactNode;
  /** A muted line or two under the title: "Last updated Oct 23 2026, 5:41pm". */
  meta?: ReactNode;
}

function Section({ title, tag, meta, children, className, ...props }: SidePanelSectionProps) {
  return (
    <section {...props} className={cx('ds-side-panel-section', className)}>
      {(title || tag || meta) && (
        <header className="ds-side-panel-section-header">
          {tag}
          {title && <h2 className="ds-side-panel-section-title">{title}</h2>}
          {meta && <div className="ds-side-panel-section-meta">{meta}</div>}
        </header>
      )}
      {children}
    </section>
  );
}

/** The panel's main buttons, in a bar stuck to the bottom so they're always in reach. Place it last. */
function Footer({ className, children, ...props }: ComponentProps<'div'>) {
  return (
    <div {...props} className={cx('ds-side-panel-footer', className)}>
      <div className="ds-side-panel-actions">{children}</div>
    </div>
  );
}

/** A white panel fixed to the right, in sections divided by hairlines. Opens beside the page in an `AppShell`. */
export const SidePanel = { Root, Section, Footer };
