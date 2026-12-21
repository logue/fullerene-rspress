import ArrowLeftIcon from '@carbon/icons/es/arrow--left/20.js';
import ArrowRightIcon from '@carbon/icons/es/arrow--right/20.js';
import { useI18n } from '@rspress/core/runtime';
import { renderInlineMarkdown, usePrevNextPage } from '@rspress/core/theme-original';

import { CarbonIcon } from './CarbonIcon';
import { toHref, useRouterLinks } from './links';

import type { ReactElement } from 'react';

/**
 * Links to the previous and next pages as Carbon clickable tiles. Carbon has no
 * previous/next component, and its own site ends pages with tiles like these. Each tile
 * shows Carbon's arrow toward the page it leads to.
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
          <CarbonIcon icon={ArrowLeftIcon} />
        </cds-clickable-tile>
      ) : (
        <span />
      )}
      {nextPage ? (
        <cds-clickable-tile href={toHref(nextPage.link)} rel="next">
          <p>{t('nextPageText')}</p>
          <p {...renderInlineMarkdown(nextPage.text)} />
          <CarbonIcon icon={ArrowRightIcon} />
        </cds-clickable-tile>
      ) : undefined}
    </nav>
  );
};
