import { Button as BaseButton } from '@base-ui/react/button';
import { cx, withClass } from '../lib/cx';
import './Button.base.css';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'inverse';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';

export interface ButtonProps extends BaseButton.Props {
  /** Visual weight. Use one `primary` per view for the main action. */
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** A round button holding only an icon. Give it an `aria-label`. */
  iconOnly?: boolean;
}

export function Button({ variant = 'secondary', size = 'md', iconOnly, className, ...props }: ButtonProps) {
  return (
    <BaseButton
      {...props}
      data-variant={variant}
      data-size={size}
      data-icon-only={iconOnly || undefined}
      className={withClass(cx('ds-button', 'ds-focus-ring'), className)}
    />
  );
}
