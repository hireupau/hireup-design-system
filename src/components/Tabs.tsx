import { Tabs as BaseTabs } from '@base-ui/react/tabs';
import { withClass } from '../lib/cx';
import './Tabs.base.css';

function Root({ className, ...props }: BaseTabs.Root.Props) {
  return <BaseTabs.Root {...props} className={withClass('ds-tabs', className)} />;
}

/** The row of tabs. Renders the sliding underline for you. */
function List({ className, children, ...props }: BaseTabs.List.Props) {
  return (
    <BaseTabs.List {...props} className={withClass('ds-tabs-list', className)}>
      {children}
      <BaseTabs.Indicator className="ds-tabs-indicator" />
    </BaseTabs.List>
  );
}

function Tab({ className, ...props }: BaseTabs.Tab.Props) {
  return <BaseTabs.Tab {...props} className={withClass('ds-tab ds-focus-ring', className)} />;
}

function Panel({ className, ...props }: BaseTabs.Panel.Props) {
  return <BaseTabs.Panel {...props} className={withClass('ds-tabs-panel', className)} />;
}

/**
 * <Tabs.Root defaultValue="a">
 *   <Tabs.List>
 *     <Tabs.Tab value="a">Overview</Tabs.Tab>
 *     <Tabs.Tab value="b">Settings</Tabs.Tab>
 *   </Tabs.List>
 *   <Tabs.Panel value="a">…</Tabs.Panel>
 *   <Tabs.Panel value="b">…</Tabs.Panel>
 * </Tabs.Root>
 */
export const Tabs = { Root, List, Tab, Panel };
