import { Menu as BaseMenu } from '@base-ui/react/menu';
import { withClass } from '../lib/cx';

interface ContentProps extends BaseMenu.Popup.Props {
  side?: BaseMenu.Positioner.Props['side'];
  align?: BaseMenu.Positioner.Props['align'];
}

/** The floating list of actions. Includes the portal and positioning. */
function Content({ className, side = 'bottom', align = 'start', ...props }: ContentProps) {
  return (
    <BaseMenu.Portal>
      <BaseMenu.Positioner className="ds-positioner" side={side} align={align} sideOffset={4}>
        <BaseMenu.Popup {...props} className={withClass('ds-popup ds-menu', className)} />
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  );
}

function Item({ className, ...props }: BaseMenu.Item.Props) {
  return <BaseMenu.Item {...props} className={withClass('ds-list-item', className)} />;
}

function Separator({ className, ...props }: BaseMenu.Separator.Props) {
  return <BaseMenu.Separator {...props} className={withClass('ds-list-separator', className)} />;
}

function GroupLabel({ className, ...props }: BaseMenu.GroupLabel.Props) {
  return <BaseMenu.GroupLabel {...props} className={withClass('ds-list-label', className)} />;
}

/**
 * A list of actions opened from a button.
 *
 * <Menu.Root>
 *   <Menu.Trigger render={<Button />}>Options</Menu.Trigger>
 *   <Menu.Content>
 *     <Menu.Item onClick={…}>Rename</Menu.Item>
 *     <Menu.Separator />
 *     <Menu.Item>Delete</Menu.Item>
 *   </Menu.Content>
 * </Menu.Root>
 */
export const Menu = {
  Root: BaseMenu.Root,
  Trigger: BaseMenu.Trigger,
  Group: BaseMenu.Group,
  Content,
  Item,
  Separator,
  GroupLabel,
};
