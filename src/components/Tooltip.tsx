import type { ReactElement, ReactNode } from 'react';
import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip';
import './Tooltip.base.css';

export interface TooltipProps extends Omit<BaseTooltip.Root.Props, 'children'> {
  /** Text shown in the tooltip. Keep it short; it is not focusable. */
  content: ReactNode;
  /** The element that triggers the tooltip. Must accept a ref and props (e.g. <Button />). */
  children: ReactElement;
  side?: BaseTooltip.Positioner.Props['side'];
}

export function Tooltip({ content, children, side = 'top', ...props }: TooltipProps) {
  return (
    <BaseTooltip.Root {...props}>
      <BaseTooltip.Trigger render={children} />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner className="ds-positioner" side={side} sideOffset={6}>
          <BaseTooltip.Popup className="ds-popup ds-tooltip">{content}</BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
}

/** Wrap the app once so adjacent tooltips open instantly after the first. */
export const TooltipProvider = BaseTooltip.Provider;
