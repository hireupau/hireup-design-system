import { Button as BaseButton } from '@base-ui/react/button';
import { cx, withClass } from '../lib/cx';
import { ArrowRightIcon } from './icons';
import './ActionLink.base.css';

export interface ActionLinkProps extends BaseButton.Props {
  /** Show the trailing arrow. Default `true`; turn it off for actions that stay on the page, such as "Dismiss". */
  arrow?: boolean;
  /** `md` (default): 14px. `lg`: 16px, for a link that leads a section. */
  size?: 'md' | 'lg';
}

/**
 * A text action in the accent colour with a trailing arrow: "See booking →".
 * The secondary action on cards and rows. Renders a <button>; pass `render={<a href="…" />}` for a link.
 */
export function ActionLink({ arrow = true, size = 'md', className, children, ...props }: ActionLinkProps) {
  return (
    <BaseButton {...props} data-size={size} className={withClass(cx('ds-action-link', 'ds-focus-ring'), className)}>
      {children}
      {arrow && <ArrowRightIcon className="ds-action-link-arrow" />}
    </BaseButton>
  );
}
