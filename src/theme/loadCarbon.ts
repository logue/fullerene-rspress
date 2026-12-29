/**
 * Loads the Carbon Web Components that the theme renders.
 *
 * Carbon Web Components only work in the browser: some modules touch `Node` or
 * `customElements` at import time and fail during static site generation. So they are
 * imported dynamically from an effect, never at the top level of a module that Rspress
 * renders on the server.
 */

/**
 * Registers `cds-tab` before `cds-tabs`. On its first update, `cds-tabs` compares each
 * tab's `value` property with its own. A tab that isn't registered yet has no such
 * property, so every tab would be deselected and every panel hidden.
 */
const loadTabs = async (): Promise<void> => {
  await import('@carbon/web-components/es/components/tabs/tab.js');
  await import('@carbon/web-components/es/components/tabs/tabs.js');
};

let loading: Promise<unknown> | undefined;

export const loadCarbon = (): Promise<unknown> => {
  loading ??= Promise.all([
    import('@carbon/web-components/es/components/notification/callout-notification.js'),
    import('@carbon/web-components/es/components/accordion/accordion.js'),
    import('@carbon/web-components/es/components/accordion/accordion-item.js'),
    loadTabs(),
    import('@carbon/web-components/es/components/list/unordered-list.js'),
    import('@carbon/web-components/es/components/list/ordered-list.js'),
    import('@carbon/web-components/es/components/list/list-item.js'),
    import('@carbon/web-components/es/components/data-table/table.js'),
    import('@carbon/web-components/es/components/data-table/table-head.js'),
    import('@carbon/web-components/es/components/data-table/table-header-row.js'),
    import('@carbon/web-components/es/components/data-table/table-header-cell.js'),
    import('@carbon/web-components/es/components/data-table/table-body.js'),
    import('@carbon/web-components/es/components/data-table/table-row.js'),
    import('@carbon/web-components/es/components/data-table/table-cell.js'),
    import('@carbon/web-components/es/components/ai-label/ai-label.js'),
    import('@carbon/web-components/es/components/button/button.js'),
    import('@carbon/web-components/es/components/code-snippet/code-snippet.js'),
    import('@carbon/web-components/es/components/combo-button/combo-button.js'),
    import('@carbon/web-components/es/components/grid/grid.js'),
    import('@carbon/web-components/es/components/grid/column.js'),
    import('@carbon/web-components/es/components/icon-indicator/icon-indicator.js'),
    import('@carbon/web-components/es/components/menu/menu.js'),
    import('@carbon/web-components/es/components/menu/menu-item.js'),
    import('@carbon/web-components/es/components/page-header/page-header-content.js'),
    import('@carbon/web-components/es/components/shape-indicator/shape-indicator.js'),
    import('@carbon/web-components/es/components/tag/tag.js'),
    import('@carbon/web-components/es/components/tile/tile.js'),
    import('@carbon/web-components/es/components/tile/clickable-tile.js'),
    import('@carbon/web-components/es/components/modal/modal.js'),
    import('@carbon/web-components/es/components/modal/modal-header.js'),
    import('@carbon/web-components/es/components/modal/modal-heading.js'),
    import('@carbon/web-components/es/components/modal/modal-close-button.js'),
    import('@carbon/web-components/es/components/modal/modal-body.js'),
    import('@carbon/web-components/es/components/search/search.js'),
    import('@carbon/web-components/es/components/contained-list/contained-list.js'),
    import('@carbon/web-components/es/components/contained-list/contained-list-item.js'),
    import('@carbon/web-components/es/components/tree-view/index.js'),
    import('@carbon/web-components/es/components/ui-shell/header.js'),
    import('@carbon/web-components/es/components/ui-shell/header-name.js'),
    import('@carbon/web-components/es/components/ui-shell/header-nav.js'),
    import('@carbon/web-components/es/components/ui-shell/header-nav-item.js'),
    import('@carbon/web-components/es/components/ui-shell/header-menu.js'),
    import('@carbon/web-components/es/components/ui-shell/header-menu-item.js'),
    import('@carbon/web-components/es/components/ui-shell/header-menu-button.js'),
    import('@carbon/web-components/es/components/ui-shell/header-global-action.js'),
    import('@carbon/web-components/es/components/ui-shell/header-panel.js'),
    import('@carbon/web-components/es/components/ui-shell/header-side-nav-items.js'),
    import('@carbon/web-components/es/components/ui-shell/side-nav.js'),
    import('@carbon/web-components/es/components/ui-shell/side-nav-items.js'),
    import('@carbon/web-components/es/components/ui-shell/side-nav-link.js'),
    import('@carbon/web-components/es/components/ui-shell/side-nav-menu.js'),
    import('@carbon/web-components/es/components/ui-shell/side-nav-menu-item.js'),
    import('@carbon/web-components/es/components/ui-shell/side-nav-divider.js')
  ]);
  return loading;
};
