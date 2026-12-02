import { Accordion as BaseAccordion } from '@base-ui/react/accordion';
import { withClass } from '../lib/cx';
import { ChevronDownIcon } from './icons';
import './Accordion.base.css';

function Root({ className, ...props }: BaseAccordion.Root.Props) {
  return <BaseAccordion.Root {...props} className={withClass('ds-accordion', className)} />;
}

function Item({ className, ...props }: BaseAccordion.Item.Props) {
  return <BaseAccordion.Item {...props} className={withClass('ds-accordion-item', className)} />;
}

/** The clickable heading. Renders the header element and chevron for you. */
function Trigger({ className, children, ...props }: BaseAccordion.Trigger.Props) {
  return (
    <BaseAccordion.Header className="ds-accordion-header">
      <BaseAccordion.Trigger {...props} className={withClass('ds-accordion-trigger ds-focus-ring', className)}>
        {children}
        <ChevronDownIcon className="ds-accordion-chevron" />
      </BaseAccordion.Trigger>
    </BaseAccordion.Header>
  );
}

function Panel({ className, children, ...props }: BaseAccordion.Panel.Props) {
  return (
    <BaseAccordion.Panel {...props} className={withClass('ds-accordion-panel', className)}>
      <div className="ds-accordion-content">{children}</div>
    </BaseAccordion.Panel>
  );
}

/**
 * <Accordion.Root>
 *   <Accordion.Item value="shipping">
 *     <Accordion.Trigger>Shipping</Accordion.Trigger>
 *     <Accordion.Panel>…</Accordion.Panel>
 *   </Accordion.Item>
 * </Accordion.Root>
 */
export const Accordion = { Root, Item, Trigger, Panel };
