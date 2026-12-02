import { useState, type ComponentProps, type ReactNode } from 'react';
import { Toggle } from '@base-ui/react/toggle';
import { ToggleGroup } from '@base-ui/react/toggle-group';
import { cx, withClass } from '../lib/cx';
import { XIcon } from './icons';
import './PillToggleGroup.base.css';

export interface PillToggleItem {
  value: string;
  label: ReactNode;
  /** Optional 14px icon before the label. */
  icon?: ReactNode;
}

export interface PillToggleGroupProps extends Omit<ToggleGroup.Props, 'value' | 'defaultValue' | 'onValueChange' | 'multiple' | 'children'> {
  /** The options, two to four. */
  items: PillToggleItem[];
  /** The selected value (controlled). */
  value?: string;
  /** The selected value to start with (uncontrolled). */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Name the group for screen readers: "Who can see your notes". */
  'aria-label': string;
  /** `choice` (default): grey outline, 14px. `filter`: navy outline, 12px, for the filter row above results. */
  variant?: 'choice' | 'filter';
}

/** A row of rounded pills where exactly one is on, such as "Private" / "Shared with team". */
export function PillToggleGroup({ items, value, defaultValue, onValueChange, variant = 'choice', className, ...props }: PillToggleGroupProps) {
  const [own, setOwn] = useState(defaultValue ?? items[0]?.value);
  const current = value ?? own;
  return (
    <ToggleGroup
      {...props}
      value={current === undefined ? [] : [current]}
      onValueChange={(next) => {
        // Keep one pill on: ignore a click that would turn the current one off.
        if (!next.length) return;
        const v = String(next[next.length - 1]);
        setOwn(v);
        onValueChange?.(v);
      }}
      className={withClass('ds-pill-group', className)}
    >
      {items.map((item) => (
        <Toggle key={item.value} value={item.value} data-variant={variant} className={cx('ds-pill', 'ds-focus-ring')}>
          {item.icon}
          {item.label}
        </Toggle>
      ))}
    </ToggleGroup>
  );
}

export interface PillProps extends Omit<Toggle.Props, 'className'> {
  className?: string;
  /** `choice` (default): grey outline, 14px. `filter`: navy outline, 12px, for the filter row above results. */
  variant?: 'choice' | 'filter';
  /** A 14px icon before the label. */
  icon?: ReactNode;
}

/** One pill that turns on and off by itself, for picking several from a set ("What support do you offer?"). Navy when on. Use `PillToggleGroup` when exactly one can be on. */
export function Pill({ variant = 'choice', icon, children, className, ...props }: PillProps) {
  return (
    <Toggle {...props} data-variant={variant} className={cx('ds-pill', 'ds-focus-ring', className)}>
      {icon}
      {children}
    </Toggle>
  );
}

export interface RemovablePillProps extends Omit<ComponentProps<'button'>, 'onClick'> {
  /** Called when the person removes it. */
  onRemove: () => void;
}

/** A selected value shown back with an ×, such as the chosen filters at the top of a filter panel. Clicking it removes it. */
export function RemovablePill({ onRemove, children, className, ...props }: RemovablePillProps) {
  return (
    <button type="button" {...props} data-variant="removable" onClick={onRemove} className={cx('ds-pill', 'ds-focus-ring', className)}>
      {children}
      <XIcon aria-hidden="true" />
      <span className="ds-visually-hidden"> (remove)</span>
    </button>
  );
}

/** Wraps loose `Pill`s and `RemovablePill`s in wrapping rows. */
export function PillGroup({ className, ...props }: ComponentProps<'div'>) {
  return <div role="group" {...props} className={cx('ds-pill-group', className)} />;
}
