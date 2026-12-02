import { Popover as BasePopover } from '@base-ui/react/popover';
import { withClass } from '../lib/cx';
import './Popover.base.css';

interface ContentProps extends BasePopover.Popup.Props {
  side?: BasePopover.Positioner.Props['side'];
  align?: BasePopover.Positioner.Props['align'];
  sideOffset?: number;
}

/** The floating panel. Includes the portal and positioning. */
function Content({ className, side = 'bottom', align = 'center', sideOffset = 8, ...props }: ContentProps) {
  return (
    <BasePopover.Portal>
      <BasePopover.Positioner className="ds-positioner" side={side} align={align} sideOffset={sideOffset}>
        <BasePopover.Popup {...props} className={withClass('ds-popup ds-popover', className)} />
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
}

function Title({ className, ...props }: BasePopover.Title.Props) {
  return <BasePopover.Title {...props} className={withClass('ds-popover-title', className)} />;
}

function Description({ className, ...props }: BasePopover.Description.Props) {
  return <BasePopover.Description {...props} className={withClass('ds-popover-description', className)} />;
}

/**
 * A non-modal floating panel anchored to a trigger.
 *
 * <Popover.Root>
 *   <Popover.Trigger render={<Button />}>Details</Popover.Trigger>
 *   <Popover.Content>
 *     <Popover.Title>…</Popover.Title>
 *     <Popover.Description>…</Popover.Description>
 *   </Popover.Content>
 * </Popover.Root>
 */
export const Popover = {
  Root: BasePopover.Root,
  Trigger: BasePopover.Trigger,
  Close: BasePopover.Close,
  Content,
  Title,
  Description,
};
