import type { ComponentProps } from 'react';
import { cx } from '../lib/cx';
import './Card.base.css';

export type CardVariant = 'flat' | 'raised' | 'pending' | 'tint';

export interface CardProps extends ComponentProps<'div'> {
  /**
   * `flat` (default): white, no shadow, for content cards. `raised`: adds `shadow-sm`, only for stats.
   * `pending`: grey with a dashed outline, for tentative items. `tint`: accent tint, for gaps and suggestions.
   */
  variant?: CardVariant;
  /** `xl` (default, 32px) for content cards; `lg` (12px) for tiles and callouts. */
  radius?: 'lg' | 'xl';
}

/** A surface on the page background, padded 24px all round. Lay out its content with `display: flex` inside. */
export function Card({ variant = 'flat', radius = 'xl', className, ...props }: CardProps) {
  return <div {...props} data-variant={variant} data-radius={radius} className={cx('ds-card', className)} />;
}
