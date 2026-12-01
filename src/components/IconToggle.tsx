import { Toggle } from '@base-ui/react/toggle';
import { cx, withClass } from '../lib/cx';
import './IconToggle.base.css';

export interface IconToggleProps extends Toggle.Props {
  /** Required: what the toggle means, since it shows only an icon. "It went well". */
  'aria-label': string;
}

/** A round, outlined icon button that stays on when pressed, such as thumbs up / down. Pass one 20px icon as children. */
export function IconToggle({ className, ...props }: IconToggleProps) {
  return <Toggle {...props} className={withClass(cx('ds-icon-toggle', 'ds-focus-ring'), className)} />;
}
