import { useLocation, useSearchParams } from '@rspress/core/runtime';
import {
  Children,
  type ForwardedRef,
  forwardRef,
  isValidElement,
  type ReactElement,
  useEffect,
  useRef,
  useState
} from 'react';

import type { PageTabProps, PageTabsProps } from '@rspress/core/theme-original';

/** `cds-tabs` reports the selected `cds-tab` in this event. */
const SELECT_EVENT = 'cds-tabs-selected';

/** The tab that a query string asks for, or the first one when it names none that exists. */
const indexOf = (search: string, id: string, count: number): number => {
  const index = Number(new URLSearchParams(search).get(id) ?? 0);
  return Number.isInteger(index) && index >= 0 && index < count ? index : 0;
};

/**
 * Views of one page, switched with `cds-tabs`. The open view is kept in the URL's query,
 * as in Rspress.
 *
 * Rspress's outline follows `data-page-tabs-active-index` on `<body>`, and the stylesheet
 * shows the view of that index. A small script sets it before the first paint, so that a
 * link to a later view doesn't flash the first one.
 *
 * `tabPosition` and `className` have no effect, as in `Tabs`.
 */
export const PageTabs = forwardRef(
  (props: PageTabsProps, forwardedReference: ForwardedRef<HTMLDivElement>): ReactElement => {
    const { children, id = 'page' } = props;
    // Drop the line breaks that MDX leaves between `<PageTab>` elements.
    const tabs = Children.toArray(children).filter(child =>
      isValidElement(child)
    ) as ReactElement<PageTabProps>[];
    const count = tabs.length;

    const { search } = useLocation();
    const [searchParameters, setSearchParameters] = useSearchParams();
    // The server doesn't know the query, so the first render always has the first tab.
    const [activeIndex, setActiveIndex] = useState(0);
    const tabsElement = useRef<HTMLElement>(null);

    useEffect(() => {
      const index = indexOf(search, id, count);
      document.body.dataset.pageTabsActiveIndex = String(index);
      setActiveIndex(index);
    }, [count, id, search]);

    useEffect(() => {
      const element = tabsElement.current;
      const handleSelect = (event: Event) => {
        const { item } = (event as CustomEvent<{ item: Element }>).detail;
        const value = item.getAttribute('value') ?? '0';
        const next = new URLSearchParams(searchParameters);
        if (value === '0') {
          next.delete(id);
        } else {
          next.set(id, value);
        }
        setSearchParameters(next);
      };
      element?.addEventListener(SELECT_EVENT, handleSelect);
      return () => {
        element?.removeEventListener(SELECT_EVENT, handleSelect);
      };
    }, [id, searchParameters, setSearchParameters]);

    // Markdown output for llms.txt: every view, one after another.
    if (import.meta.env.SSG_MD) {
      return (
        <>
          {tabs.map((tab, index) => (
            <div key={index}>
              {tab.props.label != undefined && (
                <p>
                  <strong>{tab.props.label}</strong>
                </p>
              )}
              {tab}
            </div>
          ))}
        </>
      );
    }

    // Escaped, so that the name cannot end the script element.
    const queryName = JSON.stringify(id).replace(/</g, String.raw`\u003c`);
    const script = `(function () {
  var index = Number(new URLSearchParams(location.search).get(${queryName}) || 0);
  document.body.dataset.pageTabsActiveIndex =
    Number.isInteger(index) && index >= 0 && index < ${String(count)} ? index : 0;
})();`;

    return (
      <>
        <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: script }} />
        <div ref={forwardedReference}>
          {/* No tab is marked `selected`: Carbon would prefer it to `value` on start. */}
          <cds-tabs ref={tabsElement} value={String(activeIndex)}>
            {tabs.map((tab, index) => (
              <cds-tab key={index} value={String(index)}>
                {tab.props.label ?? index}
              </cds-tab>
            ))}
          </cds-tabs>
          {tabs.map((tab, index) => (
            <div
              key={index}
              role="tabpanel"
              aria-label={typeof tab.props.label === 'string' ? tab.props.label : undefined}
              data-page-tab={index}
            >
              {tab}
            </div>
          ))}
        </div>
      </>
    );
  }
);

PageTabs.displayName = 'PageTabs';
