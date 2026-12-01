import { Input as BaseInput } from '@base-ui/react/input';
import { cx, withClass } from '../lib/cx';
import './Input.base.css';

export interface InputProps extends Omit<BaseInput.Props, 'size'> {
  size?: 'sm' | 'md' | 'lg';
}

/** Text input. Inside a `Field.Root` it is wired to the label, description and error. */
export function Input({ size = 'md', className, ...props }: InputProps) {
  return (
    <BaseInput
      {...props}
      data-size={size}
      className={withClass(cx('ds-input', 'ds-focus-ring'), className)}
    />
  );
}
