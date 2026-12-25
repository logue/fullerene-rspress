import GithubIcon from '@carbon/icons/es/logo--github/16.js';
import GitlabIcon from '@carbon/icons/es/logo--gitlab/16.js';
import { useI18n } from '@rspress/core/runtime';

import { CarbonIcon } from './CarbonIcon';

import type { SourceCodeProps } from '@rspress/core/theme-original';
import type { ReactElement } from 'react';

/** A link to source code in a repository, as a small tertiary button. */
export const SourceCode = ({ href, platform = 'github' }: SourceCodeProps): ReactElement => {
  const t = useI18n();
  if (import.meta.env.SSG_MD) {
    return <a href={href}>{t('sourceCodeText')}</a>;
  }
  return (
    <div data-source-code="">
      <cds-button kind="tertiary" size="sm" href={href} target="_blank" rel="noopener noreferrer">
        {t('sourceCodeText')}
        <CarbonIcon icon={platform === 'gitlab' ? GitlabIcon : GithubIcon} slot="icon" />
      </cds-button>
    </div>
  );
};
