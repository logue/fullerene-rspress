import TableOfContentsIcon from '@carbon/icons/es/table-of-contents/16.js';
import UpToTopIcon from '@carbon/icons/es/up-to-top/16.js';
import { useFrontmatter, useI18n, usePage, useSite } from '@rspress/core/runtime';
import {
  parseInlineMarkdownText,
  renderInlineMarkdown,
  useActiveAnchor,
  useDynamicToc,
  useEditLink,
  useReadPercent
} from '@rspress/core/theme-original';
import { createElement, type MouseEvent, type ReactElement } from 'react';

import { CarbonIcon, type IconDescriptor } from './CarbonIcon';
import { EditLink } from './DocumentFooter';

import type { Header } from '@rspress/core';

/** The id that ties the header action to the panel it opens. */
const OUTLINE_PANEL_ID = 'outline-panel';

/** Whether the page shows an outline: a doc page that has headings and allows one. */
export const useHasOutline = (): boolean => {
  const { page } = usePage();
  const { frontmatter } = useFrontmatter();
  const headers = useDynamicToc();
  const { pageType } = page;
  return (
    (pageType === 'doc' || pageType === 'doc-wide') &&
    frontmatter.outline !== false &&
    headers.length > 0
  );
};

const RING = 2 * Math.PI * 14;

const renderNode = (node: IconDescriptor, key: number): ReactElement =>
  createElement(
    node.elem,
    { key, ...node.attrs },
    ...(node.content ?? []).map((child, index) => renderNode(child, index))
  );

/**
 * The outline action's icon: Carbon's table-of-contents icon inside a ring that fills
 * as the reader moves down the page, in place of Rspress's reading-progress circle.
 */
const ReadingProgressIcon = ({ percent }: { percent: number }): ReactElement => (
  <svg
    slot="icon"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 32 32"
    width="20"
    height="20"
    aria-hidden="true"
    focusable="false"
  >
    <circle cx="16" cy="16" r="14" fill="none" strokeWidth="2" />
    <circle
      cx="16"
      cy="16"
      r="14"
      fill="none"
      strokeWidth="2"
      strokeDasharray={RING}
      strokeDashoffset={RING * (1 - Math.min(100, Math.max(0, percent)) / 100)}
      transform="rotate(-90 16 16)"
    />
    <g transform="translate(9.5 9.5) scale(0.45)">
      {(TableOfContentsIcon.content ?? []).map((child: IconDescriptor, index: number) =>
        renderNode(child, index)
      )}
    </g>
  </svg>
);

/**
 * The header action that opens the outline panel and shows reading progress. The stylesheet
 * hides it while the outline column shows.
 */
export const OutlineAction = (): ReactElement => {
  const t = useI18n();
  const [percent] = useReadPercent();
  return (
    <cds-header-global-action
      panel-id={OUTLINE_PANEL_ID}
      aria-label={t('outlineTitle')}
      tooltip-text={t('outlineTitle')}
    >
      <ReadingProgressIcon percent={percent} />
    </cds-header-global-action>
  );
};

/** Top-level headings with the deeper headings that follow each, as the sidebar groups pages. */
const groupHeaders = (headers: Header[]): { header: Header; children: Header[] }[] => {
  const top = Math.min(...headers.map(header => header.depth));
  const groups: { header: Header; children: Header[] }[] = [];
  let current: { header: Header; children: Header[] } | undefined;
  for (const header of headers) {
    if (header.depth === top || !current) {
      current = { header, children: [] };
      groups.push(current);
    } else {
      current.children.push(header);
    }
  }
  return groups;
};

const HeadingText = ({ header }: { header: Header }): ReactElement => (
  <span {...renderInlineMarkdown(header.text)} />
);

/**
 * The headings of the page, laid out like the sidebar: a heading with subheadings becomes
 * a `cds-side-nav-menu` whose first item is the heading itself.
 *
 * The edit link and back-to-top action follow the headings as ghost buttons. The LLM copy
 * and open rows of Rspress's outline are not shown.
 */
const OutlineContent = (): ReactElement => {
  const t = useI18n();
  const { site } = useSite();
  const headers = useDynamicToc();
  const { activeAnchorId } = useActiveAnchor(headers);
  const editLink = useEditLink();
  const enableScrollToTop = site.themeConfig.enableScrollToTop ?? true;

  return (
    <>
      <cds-side-nav-items>
        {groupHeaders(headers).map(({ header, children }) =>
          children.length > 0 ? (
            <cds-side-nav-menu
              key={header.id}
              title={parseInlineMarkdownText(header.text)}
              expanded
              active={[header, ...children].some(item => item.id === activeAnchorId) || undefined}
            >
              {[header, ...children].map(item => (
                <cds-side-nav-menu-item
                  key={item.id}
                  href={`#${item.id}`}
                  active={item.id === activeAnchorId || undefined}
                >
                  <HeadingText header={item} />
                </cds-side-nav-menu-item>
              ))}
            </cds-side-nav-menu>
          ) : (
            <cds-side-nav-link
              key={header.id}
              href={`#${header.id}`}
              active={header.id === activeAnchorId || undefined}
            >
              <HeadingText header={header} />
            </cds-side-nav-link>
          )
        )}
      </cds-side-nav-items>
      {editLink || enableScrollToTop ? (
        <div>
          <EditLink />
          {enableScrollToTop ? (
            <cds-button
              kind="ghost"
              size="sm"
              onClick={() => {
                globalThis.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              {t('scrollToTopText')}
              <CarbonIcon icon={UpToTopIcon} slot="icon" />
            </cds-button>
          ) : undefined}
        </div>
      ) : undefined}
    </>
  );
};

/**
 * The outline ("On this page") in Carbon's UI shell right panel, opened from the header.
 * It serves screens with no room for the outline column, and overview pages, where Rspress
 * has no such column.
 *
 * Choosing a heading closes the panel, which covers the page.
 */
export const OutlinePanel = (): ReactElement => {
  const t = useI18n();

  const close = (event: MouseEvent<HTMLElement>): void => {
    const picked = event.nativeEvent
      .composedPath()
      .some(node => node instanceof HTMLAnchorElement && node.hash !== '');
    if (picked) {
      event.currentTarget.removeAttribute('expanded');
      const action = document.querySelector(
        `cds-header-global-action[panel-id="${OUTLINE_PANEL_ID}"]`
      );
      action?.removeAttribute('active');
    }
  };

  return (
    <cds-header-panel id={OUTLINE_PANEL_ID} aria-label={t('outlineTitle')} onClick={close}>
      <OutlineContent />
    </cds-header-panel>
  );
};

/**
 * The outline in Rspress's column beside the page. The stylesheet shows it, in place of the
 * header action and its panel, on screens with room for it.
 */
export const Outline = (): ReactElement | undefined => {
  const t = useI18n();
  const [percent] = useReadPercent();

  if (!useHasOutline()) {
    return undefined;
  }

  return (
    <nav data-outline="" aria-label={t('outlineTitle')}>
      <p>
        {t('outlineTitle')}
        <ReadingProgressIcon percent={percent} />
      </p>
      <OutlineContent />
    </nav>
  );
};
