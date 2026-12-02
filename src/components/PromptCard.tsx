import type { ComponentProps, ReactNode } from 'react';
import { cx } from '../lib/cx';
import './PromptCard.base.css';

export interface PromptCardProps extends Omit<ComponentProps<'section'>, 'title'> {
  /** An `IconBadge`. */
  leading?: ReactNode;
  /** A question or prompt: "Is your availability up to date?" */
  title: ReactNode;
  /** Why it matters, in one sentence. */
  description?: ReactNode;
  /** One `Button variant="primary" size="sm"`. */
  action?: ReactNode;
}

/** A white card that asks the person to do one thing, with a small primary button: "Is your availability up to date?". */
export function PromptCard({ leading, title, description, action, className, ...props }: PromptCardProps) {
  return (
    <section {...props} className={cx('ds-prompt-card', className)}>
      {leading && <div className="ds-prompt-card-leading">{leading}</div>}
      <div className="ds-prompt-card-text">
        <p className="ds-prompt-card-title">{title}</p>
        {description && <p className="ds-prompt-card-description">{description}</p>}
      </div>
      {action && <div className="ds-prompt-card-action">{action}</div>}
    </section>
  );
}
