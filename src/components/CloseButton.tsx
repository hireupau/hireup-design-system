import type { ComponentProps } from 'react';
import { cx } from '../lib/cx';
import { XIcon } from './icons';
import './CloseButton.base.css';

/** The square close button in the top corner of side panels, dialogs and sheets. Pass `render` to use it as Base UI's `Dialog.Close`. */
export function CloseButton({ className, 'aria-label': label = 'Close', ...props }: ComponentProps<'button'>) {
  return (
    <button type="button" {...props} aria-label={label} className={cx('ds-close-button', 'ds-focus-ring', className)}>
      <XIcon />
    </button>
  );
}
