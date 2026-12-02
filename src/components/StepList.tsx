import type { ComponentProps, ReactNode } from 'react';
import { cx } from '../lib/cx';
import './StepList.base.css';

export interface StepListItem {
  title: ReactNode;
  /** One muted line after the title. */
  description?: ReactNode;
  /** An 18px icon in the round marker. Ignored when the list is `numbered`. */
  icon?: ReactNode;
}

export interface StepListProps extends Omit<ComponentProps<'ol'>, 'children'> {
  items: StepListItem[];
  /** `numbered`: navy circles counting 1, 2, 3, for steps in order. `icon` (default): white circles holding each item's icon, for facts about what happens. */
  variant?: 'icon' | 'numbered';
}

/** "How it works": a short list of steps or facts, each with a round marker, a title and an optional line. */
export function StepList({ items, variant = 'icon', className, ...props }: StepListProps) {
  return (
    <ol {...props} data-variant={variant} className={cx('ds-step-list', className)}>
      {items.map((item, i) => (
        <li key={i} className="ds-step-list-item">
          <span className="ds-step-list-marker" aria-hidden="true">
            {variant === 'numbered' ? i + 1 : item.icon}
          </span>
          <span className="ds-step-list-text">
            <strong className="ds-step-list-title">{item.title}</strong>
            {item.description && <span className="ds-step-list-description">{item.description}</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}
