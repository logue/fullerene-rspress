import { useLang } from '@rspress/core/runtime';

import { themeText, type ThemeText } from './i18n';

/** The theme's texts for the language of the current page. */
export const useThemeText = (): ThemeText => themeText(useLang());
