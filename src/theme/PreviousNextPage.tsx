import { useI18n } from '@rspress/core/runtime';
import { renderInlineMarkdown, usePrevNextPage } from '@rspress/core/theme-original';

import { toHref, useRouterLinks } from './links';

import type { ReactElement } from 'react';

/**
 * Links to the previous and next pages as Carbon clickable tiles. Carbon has no
 * previous/next component, and its own site ends pages with tiles like these.
 */
// rslint-disable-next-line unicorn/name-replacements -- Rspress looks the part up by this name.
export const PrevNextPage = (): ReactElement | undefined => {
  const { prevPage, nextPage } = usePrevNextPage();
  const t = useI18n();
  const element = useRouterLinks<HTMLElement>();

  if (!prevPage && !nextPage) {
    return undefined;
  }

  return (
    <nav ref={element} aria-label={`${t('prevPageText')} / ${t('nextPageText')}`}>
      {prevPage ? (
        <cds-clickable-tile href={toHref(prevPage.link)} rel="prev">
          <p>{t('prevPageText')}</p>
          <p {...renderInlineMarkdown(prevPage.text)} />
        </cds-clickable-tile>
      ) : (
        <span />
      )}
      {nextPage ? (
        <cds-clickable-tile href={toHref(nextPage.link)} rel="next">
          <p>{t('nextPageText')}</p>
          <p {...renderInlineMarkdown(nextPage.text)} />
        </cds-clickable-tile>
      ) : undefined}
    </nav>
  );
};
