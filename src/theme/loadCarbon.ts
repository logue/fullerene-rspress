/**
 * Loads the Carbon Web Components that the theme renders.
 *
 * Carbon Web Components only work in the browser: some modules touch `Node` or
 * `customElements` at import time and fail during static site generation. So they are
 * imported dynamically from an effect, never at the top level of a module that Rspress
 * renders on the server.
 */
let loading: Promise<unknown> | undefined;

export const loadCarbon = (): Promise<unknown> => {
  loading ??= Promise.all([
    import('@carbon/web-components/es/components/notification/callout-notification.js'),
    import('@carbon/web-components/es/components/accordion/accordion.js'),
    import('@carbon/web-components/es/components/accordion/accordion-item.js'),
    import('@carbon/web-components/es/components/tabs/tabs.js'),
    import('@carbon/web-components/es/components/tabs/tab.js'),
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
    import('@carbon/web-components/es/components/code-snippet/code-snippet.js')
  ]);
  return loading;
};
