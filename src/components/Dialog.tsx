import type { ComponentProps, ReactNode } from 'react';
import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import { cx, withClass } from '../lib/cx';
import { CloseButton } from './CloseButton';
import './Dialog.base.css';

interface ContentProps extends BaseDialog.Popup.Props {
  /** Show the × button in the top-right corner. */
  showClose?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

/** The dialog surface. Includes the portal, backdrop and centering. */
function Content({ children, className, showClose = true, size = 'md', ...props }: ContentProps) {
  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop className="ds-dialog-backdrop" />
      <BaseDialog.Viewport className="ds-dialog-viewport">
        <BaseDialog.Popup {...props} data-size={size} className={withClass('ds-dialog', className)}>
          {children as ReactNode}
          {showClose && (
            <BaseDialog.Close className="ds-dialog-close" render={<CloseButton />} />
          )}
        </BaseDialog.Popup>
      </BaseDialog.Viewport>
    </BaseDialog.Portal>
  );
}

function Title({ className, ...props }: BaseDialog.Title.Props) {
  return <BaseDialog.Title {...props} className={withClass('ds-dialog-title', className)} />;
}

function Description({ className, ...props }: BaseDialog.Description.Props) {
  return <BaseDialog.Description {...props} className={withClass('ds-dialog-description', className)} />;
}

/** Right-aligned row for the dialog's buttons. */
function Footer({ className, ...props }: ComponentProps<'div'>) {
  return <div {...props} className={cx('ds-dialog-footer', className)} />;
}

/**
 * A modal window.
 *
 * <Dialog.Root>
 *   <Dialog.Trigger render={<Button />}>Open</Dialog.Trigger>
 *   <Dialog.Content>
 *     <Dialog.Title>…</Dialog.Title>
 *     <Dialog.Description>…</Dialog.Description>
 *     <Dialog.Footer>
 *       <Dialog.Close render={<Button />}>Cancel</Dialog.Close>
 *       <Button variant="primary">Save</Button>
 *     </Dialog.Footer>
 *   </Dialog.Content>
 * </Dialog.Root>
 */
export const Dialog = {
  Root: BaseDialog.Root,
  Trigger: BaseDialog.Trigger,
  Close: BaseDialog.Close,
  Content,
  Title,
  Description,
  Footer,
};
