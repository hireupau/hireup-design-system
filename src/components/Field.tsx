import { Field as BaseField } from '@base-ui/react/field';
import type { ComponentProps, ReactNode } from 'react';
import { cx, withClass } from '../lib/cx';
import './Field.base.css';

function Root({ className, ...props }: BaseField.Root.Props) {
  return <BaseField.Root {...props} className={withClass('ds-field', className)} />;
}

function Label({ size = 'md', className, ...props }: BaseField.Label.Props & { /** `lg`: 16px, for a question that is the page's main content, as in onboarding. */ size?: 'md' | 'lg' }) {
  return <BaseField.Label {...props} data-size={size} className={withClass('ds-field-label', className)} />;
}

/** A labelled group of fields or controls, stacked 12px apart. Renders a <fieldset> with an optional <legend>. */
function Group({ legend, children, className, ...props }: ComponentProps<'fieldset'> & { legend?: ReactNode }) {
  return (
    <fieldset {...props} className={cx('ds-field-group', className)}>
      {legend && <legend className="ds-field-label">{legend}</legend>}
      {children}
    </fieldset>
  );
}

function Description({ className, ...props }: BaseField.Description.Props) {
  return <BaseField.Description {...props} className={withClass('ds-field-description', className)} />;
}

function Error({ className, ...props }: BaseField.Error.Props) {
  return <BaseField.Error {...props} className={withClass('ds-field-error', className)} />;
}

/**
 * Groups a label, a control and helper text, and connects them for
 * accessibility and validation.
 *
 * <Field.Root>
 *   <Field.Label>Email</Field.Label>
 *   <Input type="email" required />
 *   <Field.Description>We never share it.</Field.Description>
 *   <Field.Error />
 * </Field.Root>
 */
export const Field = { Root, Label, Description, Error, Group };
