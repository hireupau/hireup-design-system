import type { ReactNode } from 'react';
import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import { withClass } from '../lib/cx';
import { CloseButton } from './CloseButton';
import './Sheet.base.css';

interface ContentProps extends BaseDialog.Popup.Props {
  /** Show the close button in the top-right corner. */
  showClose?: boolean;
  /** Name the close button for screen readers: "Close profile". */
  closeLabel?: string;
}

/** The full-screen surface. Slides up from the bottom; scrolls as one page. Includes the portal and backdrop. */
function Content({ children, className, showClose = true, closeLabel = 'Close', ...props }: ContentProps) {
  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop className="ds-sheet-backdrop" />
      <BaseDialog.Popup {...props} className={withClass('ds-sheet', className)}>
        {showClose && <BaseDialog.Close className="ds-sheet-close" render={<CloseButton aria-label={closeLabel} />} />}
        {children as ReactNode}
      </BaseDialog.Popup>
    </BaseDialog.Portal>
  );
}

/**
 * A full-screen modal that slides up, for a whole profile or preview. Use `Dialog` for a short task.
 *
 * <Sheet.Root open={open} onOpenChange={setOpen}>
 *   <Sheet.Content aria-label="Jessica’s profile">…</Sheet.Content>
 * </Sheet.Root>
 */
export const Sheet = {
  Root: BaseDialog.Root,
  Trigger: BaseDialog.Trigger,
  Close: BaseDialog.Close,
  Title: BaseDialog.Title,
  Content,
};
