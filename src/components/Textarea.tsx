import type { ComponentProps } from 'react';
import { Field } from '@base-ui/react/field';
import { cx } from '../lib/cx';
import './Textarea.base.css';

export interface TextareaProps extends ComponentProps<'textarea'> {
  /** Grow with the text instead of scrolling. Starts one line tall unless `rows` says otherwise. */
  autoGrow?: boolean;
}

/** Multi-line text input, in the same look as `Input`. Inside a `Field.Root` it is wired to the label, description and error. */
export function Textarea({ autoGrow, className, rows = autoGrow ? 1 : 3, ...props }: TextareaProps) {
  return (
    <Field.Control
      render={<textarea rows={rows} {...props} />}
      data-auto-grow={autoGrow ? '' : undefined}
      className={cx('ds-textarea', 'ds-focus-ring', className)}
    />
  );
}
