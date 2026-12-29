import { useLangsMenu } from '@rspress/core/dist/theme/components/Nav/hooks.js';
import { useI18n, useLang } from '@rspress/core/runtime';

import { flagOf } from './flags';
import { toHref } from './links';

import type { CSSProperties, MouseEvent, ReactElement } from 'react';

type LocaleSelectEvent = Parameters<ReturnType<typeof useLangsMenu>['onLocaleSelect']>[0];

/**
 * The language switcher among the header's actions, like the keyboard menu of the classic
 * Mac OS: the button is the flag of the page's language, and the menu lists each language
 * with its flag and name. The flags are emoji, drawn with the theme's Twemoji font.
 *
 * `trigger-content` takes only text, and it is the button's accessible name. So it holds
 * the language's name, which the stylesheet hides, and the flag comes from `--c60-flag`.
 */
export const LanguageMenu = (): ReactElement | undefined => {
  const { items, activeValue, onLocaleSelect } = useLangsMenu();
  const lang = useLang();
  const t = useI18n();

  if (items.length < 2) {
    return undefined;
  }

  // Rspress remembers the choice, or it would send the reader back to the browser's
  // language on the next load. It looks for the link that was clicked, which Carbon keeps
  // in a shadow root, so it gets an equal one.
  const remember = (event: MouseEvent, hreflang: string): void => {
    const target = document.createElement('a');
    target.hreflang = hreflang;
    const { type, button, altKey } = event;
    onLocaleSelect({ type, button, altKey, target } as unknown as LocaleSelectEvent);
  };

  const label = t('languagesText');

  return (
    <cds-header-menu
      // A new language gets a new element, which closes the menu.
      key={lang}
      role="none"
      trigger-content={activeValue ? `${label}: ${activeValue}` : label}
      menu-label={label}
      data-languages=""
      style={{ '--c60-flag': `'${flagOf(lang)}'` } as CSSProperties}
    >
      {items.map(item => {
        const active = item.lang === lang;
        return (
          <cds-header-menu-item
            key={item.lang}
            href={toHref(item.link)}
            hrefLang={item.lang}
            rel={item.rel}
            is-active={active || undefined}
            // Not `page`, with which Carbon leaves out the style of the active item.
            aria-current={active ? 'true' : undefined}
            onClickCapture={event => {
              remember(event, item.lang);
            }}
            onAuxClickCapture={event => {
              remember(event, item.lang);
            }}
          >
            <span aria-hidden="true" data-flag="">
              {flagOf(item.lang)}
            </span>
            <span lang={item.lang}>{item.text}</span>
          </cds-header-menu-item>
        );
      })}
    </cds-header-menu>
  );
};
