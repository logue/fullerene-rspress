import EditIcon from '@carbon/icons/es/edit/16.js';
import { useI18n, usePage, useSite } from '@rspress/core/runtime';
import { useEditLink } from '@rspress/core/theme-original';

import { CarbonIcon } from './CarbonIcon';
import { PrevNextPage as PreviousNextPage } from './PreviousNextPage';

import type { ReactElement } from 'react';

/** The "Edit this page" link as a ghost button. Shown when `themeConfig.editLink` is set. */
export const EditLink = (): ReactElement | undefined => {
  const editLink = useEditLink();
  return editLink ? (
    <cds-button
      kind="ghost"
      size="sm"
      href={editLink.link}
      target="_blank"
      rel="noopener noreferrer"
    >
      {editLink.text}
      <CarbonIcon icon={EditIcon} slot="icon" />
    </cds-button>
  ) : undefined;
};

/** When, and optionally by whom, the page was last changed. Needs `themeConfig.lastUpdated`. */
export const LastUpdated = (): ReactElement | undefined => {
  const { page } = usePage();
  const { site } = useSite();
  const t = useI18n();
  const { lastUpdatedTime, lastUpdatedAuthor } = page;

  if (!site.themeConfig.lastUpdated || !lastUpdatedTime) {
    return undefined;
  }
  return (
    <p>
      {t('lastUpdatedText')}: {lastUpdatedTime}
      {lastUpdatedAuthor ? ` ${t('lastUpdatedAuthorText')} ${lastUpdatedAuthor}` : undefined}
    </p>
  );
};

/** The end of a doc page: the edit link and last update, then the previous and next pages. */
// rslint-disable-next-line unicorn/name-replacements -- Rspress looks the part up by this name.
export const DocFooter = (): ReactElement => (
  <footer>
    <div>
      <EditLink />
      <LastUpdated />
    </div>
    <PreviousNextPage />
  </footer>
);
