import { useState, type ReactNode } from 'react';
import { Toggle } from '@base-ui/react/toggle';
import { ToggleGroup } from '@base-ui/react/toggle-group';
import { cx, withClass } from '../lib/cx';
import './SegmentedControl.base.css';

export interface SegmentedControlProps extends Omit<ToggleGroup.Props, 'value' | 'defaultValue' | 'onValueChange' | 'multiple' | 'children'> {
  /** Two or three short options: [{ value: 'week', label: 'Weekly' }, …]. */
  items: { value: string; label: ReactNode }[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Name the control for screen readers: "Calendar view". */
  'aria-label': string;
  /** `md` (default): a small lavender track. `sm`: a white outlined track, 32px, for map controls. */
  size?: 'sm' | 'md';
}

/** A small lavender track with two or three options and one selected in white, such as Weekly / Monthly. */
export function SegmentedControl({ items, value, defaultValue, onValueChange, size = 'md', className, ...props }: SegmentedControlProps) {
  const [own, setOwn] = useState(defaultValue ?? items[0]?.value);
  const current = value ?? own;
  return (
    <ToggleGroup
      {...props}
      data-size={size}
      value={current === undefined ? [] : [current]}
      onValueChange={(next) => {
        if (!next.length) return;
        const v = String(next[next.length - 1]);
        setOwn(v);
        onValueChange?.(v);
      }}
      className={withClass('ds-segmented', className)}
    >
      {items.map((item) => (
        <Toggle key={item.value} value={item.value} className={cx('ds-segmented-option', 'ds-focus-ring')}>
          {item.label}
        </Toggle>
      ))}
    </ToggleGroup>
  );
}
