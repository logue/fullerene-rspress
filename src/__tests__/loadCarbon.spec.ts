// @rstest-environment happy-dom
import { describe, expect, it, rs } from 'rstack/test';

import { loadCarbon } from '@/theme/loadCarbon';

const registeredBeforeTabs = rs.hoisted(() => ({ tab: false }));

// Stands in for `tabs.js` to record whether `cds-tab` exists when that module loads.
rs.mock('@carbon/web-components/es/components/tabs/tabs.js', () => {
  registeredBeforeTabs.tab = customElements.get('cds-tab') !== undefined;
  return {};
});

describe('loadCarbon', () => {
  // Otherwise `cds-tabs` deselects every tab and hides every panel on page load.
  it('registers cds-tab before it loads cds-tabs', async () => {
    await loadCarbon();
    expect(registeredBeforeTabs.tab).toBe(true);
  });

  it('registers the status indicators', async () => {
    await loadCarbon();
    expect(customElements.get('cds-icon-indicator')).toBeDefined();
    expect(customElements.get('cds-shape-indicator')).toBeDefined();
  });

  it('registers the Carbon Tree View components', async () => {
    await loadCarbon();
    expect(customElements.get('cds-tree-view')).toBeDefined();
    expect(customElements.get('cds-tree-node')).toBeDefined();
  });
});
