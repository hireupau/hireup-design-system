import type { ComponentProps } from 'react';
import { cx } from '../lib/cx';
import './Tag.base.css';

export type TagTone = 'success' | 'danger' | 'neutral' | 'accent' | 'muted';

export interface TagProps extends ComponentProps<'span'> {
  /** `success` for opportunities, `danger` for cancellations, `neutral` for pending, `accent` for information, `muted` for who can see something ("Private", "Shared with team") and counts ("7 clients"). Default `success`. */
  tone?: TagTone;
  /** `md`: 14px, beside a large figure such as a budget. `count`: a small navy circle holding a number, such as a filter count. */
  size?: 'sm' | 'md' | 'count';
}

/** A short status label above a title, such as "Quick Job" or "Cancellation". Always a word, never colour alone. */
export function Tag({ tone = 'success', size = 'sm', className, ...props }: TagProps) {
  return <span {...props} data-tone={tone} data-size={size} className={cx('ds-tag', className)} />;
}
