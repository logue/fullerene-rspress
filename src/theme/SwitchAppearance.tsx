import AsleepIcon from '@carbon/icons/es/asleep/20.js';
import LightIcon from '@carbon/icons/es/light/20.js';
import { ThemeContext, useI18n } from '@rspress/core/runtime';
import { type ReactElement, useContext } from 'react';

import { CarbonIcon } from './CarbonIcon';

/**
 * Rspress's light and dark switch as a Carbon header action.
 *
 * Both icons are rendered and the stylesheet shows the one for the theme in effect, so
 * the server markup does not depend on the reader's setting.
 */
export const SwitchAppearance = ({ onClick }: { onClick?: () => void }): ReactElement => {
  const { theme, setTheme } = useContext(ThemeContext);
  const t = useI18n();

  return (
    <cds-header-global-action
      aria-label={t('themeText')}
      tooltip-text={t('themeText')}
      onClick={() => {
        setTheme?.(theme === 'dark' ? 'light' : 'dark');
        onClick?.();
      }}
    >
      <CarbonIcon icon={AsleepIcon} slot="icon" data-appearance="light" />
      <CarbonIcon icon={LightIcon} slot="icon" data-appearance="dark" />
    </cds-header-global-action>
  );
};
