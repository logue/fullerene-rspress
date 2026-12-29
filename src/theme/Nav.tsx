import SearchIcon from '@carbon/icons/es/search/20.js';
import { NoSSR, useI18n, useLang, useSite, withBase } from '@rspress/core/runtime';
import { type ReactElement, useEffect, useState } from 'react';

import { CarbonIcon } from './CarbonIcon';
import { LanguageMenu } from './LanguageMenu';
import { OutlineAction, OutlinePanel, useHasOutline } from './Outline';
import { SearchModal } from './Search';
import { useHasSidebar } from './Sidebar';
import { SwitchAppearance } from './SwitchAppearance';
import { useRouterLinks, useSideNavLinks } from './links';
import { HeaderNavEntries, SideNavHeaderEntries, useNavEntries } from './navItems';
import { SideNavSocialLinks, SocialActions } from './socialLinks';

import type { NavProps } from '@rspress/core/theme-original';

/** Rspress's rule: a `force-*` dark mode (or `false`) leaves no switch to show. */
const canSwitchAppearance = (darkMode: unknown): boolean =>
  darkMode !== false && !(typeof darkMode === 'string' && darkMode.startsWith('force-'));

/**
 * Rspress's nav bar as Carbon's UI shell header.
 *
 * - `cds-header-name` carries the site title. A logo image is not shown: Carbon's header
 *   has no place for one.
 * - Nav entries go in `cds-header-nav`, which Carbon hides on small screens. There the
 *   menu button opens a side nav that lists them.
 * - Search, the light and dark switch and social links are `cds-header-global-action`s.
 *   Search opens a Carbon modal with `cds-search` (see `SearchModal`). On doc pages, an outline action
 *   opens the page outline in Carbon's right panel and shows reading progress. Social links keep `href`, so they stay
 *   real links; Carbon shows no tooltip on a linked action. On phones they move to the side
 *   nav, because the header has no room for them.
 * - The language switcher is a `cds-header-menu` among the actions, at every width.
 *
 * The `before*` and `after*` slots that Rspress's `Nav` takes keep roughly their places.
 */
export const Nav = (props: NavProps): ReactElement => {
  const {
    beforeNavTitle,
    afterNavTitle,
    navTitle,
    beforeLeftNavItems,
    afterLeftNavItems,
    beforeRightNavItems,
    afterRightNavItems,
    beforeNavMenu,
    afterNavMenu
  } = props;
  const { site } = useSite();
  const lang = useLang();
  const entries = useNavEntries();
  const hasSidebar = useHasSidebar();
  const hasOutline = useHasOutline();
  const t = useI18n();
  const [searchOpen, setSearchOpen] = useState(false);
  const header = useRouterLinks<HTMLElement>();

  // Ctrl+K or Cmd+K opens and closes search, as in Rspress.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.code === 'KeyK' && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        setSearchOpen(open => !open);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);
  const sideNav = useSideNavLinks();

  const title = site.themeConfig.locales.find(locale => locale.lang === lang)?.title ?? site.title;

  return (
    <>
      <cds-header ref={header} aria-label={title}>
        <cds-header-menu-button
          button-label-active={t('menuTitle')}
          button-label-inactive={t('menuTitle')}
        />
        {beforeNavTitle}
        {navTitle ?? <cds-header-name href={withBase('/')}>{title}</cds-header-name>}
        {afterNavTitle}
        <cds-header-nav menu-bar-label={title}>
          {beforeLeftNavItems}
          <HeaderNavEntries entries={entries} />
          {afterLeftNavItems}
          {beforeRightNavItems}
          {afterRightNavItems}
        </cds-header-nav>
        <div>
          {beforeNavMenu}
          <cds-header-global-action
            aria-label={t('searchPlaceholderText')}
            tooltip-text={t('searchPlaceholderText')}
            onClick={() => {
              setSearchOpen(true);
            }}
          >
            <CarbonIcon icon={SearchIcon} slot="icon" />
          </cds-header-global-action>
          {hasOutline ? <OutlineAction /> : undefined}
          <LanguageMenu />
          {canSwitchAppearance(site.themeConfig.darkMode) ? <SwitchAppearance /> : undefined}
          <SocialActions />
          {afterNavMenu}
        </div>
        {hasOutline ? <OutlinePanel /> : undefined}
      </cds-header>
      {hasSidebar ? undefined : (
        // Pages without a sidebar still need the side nav on small screens, for the
        // header's nav entries. `is-not-persistent` keeps it closed on large screens.
        <cds-side-nav ref={sideNav} aria-label={t('menuTitle')} is-not-persistent="">
          <cds-side-nav-items>
            <SideNavHeaderEntries entries={entries} />
            <SideNavSocialLinks />
          </cds-side-nav-items>
        </cds-side-nav>
      )}
      <NoSSR>
        <SearchModal
          open={searchOpen}
          onClose={() => {
            setSearchOpen(false);
          }}
        />
      </NoSSR>
    </>
  );
};
