import {
  cleanUrlByConfig,
  isExternalUrl,
  removeBase,
  useLocation,
  withBase
} from '@rspress/core/runtime';
import { useLinkNavigate } from '@rspress/core/theme-original';
import { type RefObject, useEffect, useRef } from 'react';

/**
 * The `href` to put on a Carbon Web Component for a link from Rspress's config or
 * sidebar, with the site's base path added the way Rspress's own `Link` does.
 */
export const toHref = (link: string): string =>
  isExternalUrl(link) || link.startsWith('#') ? link : withBase(cleanUrlByConfig(link));

/** Attributes that open an external link in a new tab, as Rspress's `Link` does. */
export const externalLinkAttributes = (link: string): { target?: string; rel?: string } =>
  isExternalUrl(link) ? { target: '_blank', rel: 'noopener noreferrer' } : {};

/**
 * Keeps Rspress's in-page navigation for links that Carbon Web Components draw.
 *
 * `cds-side-nav-link`, `cds-header-nav-item`, `cds-clickable-tile` and the like render
 * their `<a>` inside a shadow root, where Rspress's `Link` cannot reach. A click on one
 * still passes through the element this hook is attached to, so the hook finds the
 * anchor in the event's path and hands same-site links to Rspress's router. Everything
 * else, such as a new-tab click or an external link, is left to the browser.
 */
export const useRouterLinks = <T extends HTMLElement>(): RefObject<T | null> => {
  const element = useRef<T>(null);
  const navigate = useLinkNavigate();

  useEffect(() => {
    const root = element.current;
    if (!root) {
      return;
    }

    const handleClick = (event: MouseEvent): void => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const anchor = event
        .composedPath()
        .find((node): node is HTMLAnchorElement => node instanceof HTMLAnchorElement);
      if (!anchor?.href || anchor.hasAttribute('download')) {
        return;
      }
      if (anchor.target && anchor.target !== '_self') {
        return;
      }
      const url = new URL(anchor.href, globalThis.location.href);
      if (url.origin !== globalThis.location.origin) {
        return;
      }
      // A link to a heading on this page is left to the browser, which scrolls to it.
      if (
        url.hash &&
        url.pathname === globalThis.location.pathname &&
        url.search === globalThis.location.search
      ) {
        return;
      }
      event.preventDefault();
      void navigate(`${removeBase(url.pathname)}${url.search}${url.hash}`);
    };

    root.addEventListener('click', handleClick);
    return () => {
      root.removeEventListener('click', handleClick);
    };
  }, [navigate]);

  return element;
};

/**
 * `useRouterLinks` for a `cds-side-nav`, which on small screens opens over the page. It
 * closes when the reader moves to another page, as a full page load would leave it.
 * Carbon then resets the header's menu button itself.
 */
export const useSideNavLinks = (): RefObject<HTMLElement | null> => {
  const element = useRouterLinks<HTMLElement>();
  const { pathname } = useLocation();

  useEffect(() => {
    element.current?.removeAttribute('expanded');
  }, [element, pathname]);

  return element;
};
