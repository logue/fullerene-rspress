import CopyLinkIcon from '@carbon/icons/es/copy--link/16.js';
import MarkdownIcon from '@carbon/icons/es/markdown/16.js';
import { useI18n, useLang, useSite } from '@rspress/core/runtime';
import {
  copyToClipboard,
  IconAnthropic,
  IconOpenAI,
  type LlmsContainerProps,
  type LlmsViewOptionsItem,
  SvgWrapper,
  useMdUrl
} from '@rspress/core/theme-original';
import { type ReactElement, type ReactNode, useEffect, useMemo, useRef, useState } from 'react';

import { CarbonIcon } from './CarbonIcon';

const DEFAULT_OPTIONS: LlmsViewOptionsItem[] = [
  'markdownLink',
  'viewMarkdown',
  'chatgpt',
  'claude'
];

/** Rspress has no text for "copied", so the feedback follows Carbon's own wording. */
const COPIED: Record<string, string> = {
  en: 'Copied!',
  ja: 'コピーしました',
  ko: '복사했습니다',
  zh: '已复制'
};

const DEV_WARNING =
  'Warning: Markdown content is unavailable in development mode; run `rspress build` to use this feature.';

const cache: Map<string, string> = new Map();

/** The page's Markdown, as Rspress's own copy button fetches it. */
const fetchMarkdown = async (url: string): Promise<string> => {
  if (import.meta.env.DEV) {
    return DEV_WARNING;
  }
  const cached = cache.get(url);
  if (cached !== undefined) {
    return cached;
  }
  const content = await fetch(url).then(response => response.text());
  cache.set(url, content);
  return content;
};

type MenuItem = { title: string; href?: string; onClick?: () => void; icon?: ReactNode };

/**
 * The Markdown actions beside a page title, as one Carbon combo button: the button copies
 * the page as Markdown, and its menu holds the view options (copy the Markdown link,
 * view the Markdown, open in a chat).
 *
 * Rspress renders `LlmsCopyButton` and `LlmsViewOptions` inside this container. Carbon's
 * combo button is one element, so the container renders both actions itself and leaves
 * its children out.
 */
export const LlmsContainer = (_props: LlmsContainerProps): ReactElement | undefined => {
  const t = useI18n();
  const lang = useLang();
  const { site } = useSite();
  const { pathname } = useMdUrl();
  const reference = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const llmsUI = site.themeConfig.llmsUI;
  const configured = typeof llmsUI === 'object' ? llmsUI.viewOptions : undefined;
  const options = configured === false ? [] : (configured ?? DEFAULT_OPTIONS);

  const items = useMemo((): MenuItem[] => {
    const markdownUrl =
      typeof window === 'undefined' ? pathname : new URL(pathname, globalThis.location.origin).href;
    const q = `Read ${markdownUrl}, I want to ask questions about it.`;
    const builtin: Record<string, MenuItem> = {
      markdownLink: {
        title: t('copyMarkdownLinkText'),
        onClick: () => void copyToClipboard(markdownUrl),
        icon: <CarbonIcon icon={CopyLinkIcon} />
      },
      viewMarkdown: {
        title: t('viewMarkdownText'),
        href: pathname,
        icon: <CarbonIcon icon={MarkdownIcon} />
      },
      // Carbon has no logos for these services, so they keep Rspress's icons.
      chatgpt: {
        title: t('openInText', { name: 'ChatGPT' }),
        icon: <SvgWrapper icon={IconOpenAI} />,
        href: `https://chatgpt.com/?${new URLSearchParams({ hints: 'search', q }).toString()}`
      },
      claude: {
        title: t('openInText', { name: 'Claude' }),
        icon: <SvgWrapper icon={IconAnthropic} />,
        href: `https://claude.ai/new?${new URLSearchParams({ q }).toString()}`
      }
    };
    return options.flatMap((option): MenuItem[] => {
      if (typeof option === 'string') {
        const found = builtin[option] as MenuItem | undefined;
        return found ? [found] : [];
      }
      // A site's own item may give its icon as an SVG string or a path, as Rspress allows.
      const { icon } = option;
      return [{ ...option, icon: typeof icon === 'string' ? <SvgWrapper icon={icon} /> : icon }];
    });
  }, [options, pathname, t]);

  useEffect(() => {
    const element = reference.current;
    if (!element) {
      return;
    }
    const copyPage = async (): Promise<void> => {
      setBusy(true);
      try {
        if (await copyToClipboard(await fetchMarkdown(pathname))) {
          setCopied(true);
          globalThis.setTimeout(() => {
            setCopied(false);
          }, 2000);
        }
      } finally {
        setBusy(false);
      }
    };
    const onClick = (event: Event): void => {
      const path = event.composedPath();
      const menuItem = path.find(
        (node): node is HTMLElement =>
          node instanceof HTMLElement && node.tagName === 'CDS-MENU-ITEM'
      );
      if (menuItem) {
        const item = items[Number(menuItem.dataset.index)] as MenuItem | undefined;
        if (item?.href) {
          window.open(item.href, '_blank', 'noopener,noreferrer');
        } else if (item?.onClick) {
          item.onClick();
        }
        return;
      }
      // The chevron opens the menu; only the main button copies.
      const tags = new Set(path.map(node => (node instanceof HTMLElement ? node.tagName : '')));
      if (!tags.has('CDS-BUTTON') || tags.has('CDS-ICON-BUTTON')) {
        return;
      }
      void copyPage();
    };
    element.addEventListener('click', onClick);
    return () => {
      element.removeEventListener('click', onClick);
    };
  }, [items, pathname]);

  if (import.meta.env.SSG_MD || !pathname) {
    return undefined;
  }

  const label = copied ? (COPIED[lang.split('-')[0] ?? ''] ?? COPIED.en) : t('copyMarkdownText');

  return (
    <div className="rp-not-doc" ref={reference}>
      {items.length > 0 ? (
        <cds-combo-button
          label={label}
          size="sm"
          menu-alignment="bottom"
          disabled={busy || undefined}
        >
          <cds-menu>
            {items.map((item, index) => (
              <cds-menu-item key={item.title} label={item.title} data-index={index}>
                {item.icon ? <span slot="render-icon">{item.icon}</span> : undefined}
              </cds-menu-item>
            ))}
          </cds-menu>
        </cds-combo-button>
      ) : (
        // With the view options turned off, the copy action stands alone.
        <cds-button kind="tertiary" size="sm" disabled={busy || undefined}>
          {label}
        </cds-button>
      )}
    </div>
  );
};
