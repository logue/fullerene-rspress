import { useLangsMenu, useVersionsMenu } from '@rspress/core/dist/theme/components/Nav/hooks.js';
import { matchNavbar, useI18n, useLocation, useNav } from '@rspress/core/runtime';

import { externalLinkAttributes, toHref } from './links';

import type { NavItem } from '@rspress/core';
import type { ReactElement } from 'react';

/** A nav entry that opens a page: what both Carbon menus can show. */
export type NavLink = {
  text: string;
  link: string;
  active: boolean;
  lang?: string;
  rel?: string;
};

/** A top-level nav entry: a link, or a menu of links. */
export type NavEntry =
  ({ kind: 'link' } & NavLink) | { kind: 'menu'; text: string; active: boolean; links: NavLink[] };

const hasItems = (item: NavItem): item is NavItem & { items: NavItem[] } =>
  'items' in item && Array.isArray(item.items) && item.items.length > 0;

type LinkedNavItem = { text: string; link: string; lang?: string; rel?: string };

const hasLink = (item: NavItem): item is NavItem & LinkedNavItem =>
  'link' in item && typeof item.link === 'string' && item.link.length > 0;

/**
 * Carbon's header menus are one level deep, so links nested further down are lifted
 * into the menu that holds them, in order.
 */
const collectLinks = (item: NavItem, pathname: string): NavLink[] => {
  const own: NavLink[] = hasLink(item)
    ? [
        {
          text: item.text,
          link: item.link,
          active: matchNavbar(item, pathname),
          lang: item.lang,
          rel: item.rel
        }
      ]
    : [];
  return hasItems(item)
    ? [...own, ...item.items.flatMap(child => collectLinks(child, pathname))]
    : own;
};

/**
 * Rspress's nav config, plus its language and version switchers, as one list for the
 * Carbon header. Left and right items share Carbon's single menu bar, left first.
 */
export const useNavEntries = (): NavEntry[] => {
  const navList = useNav();
  const { pathname } = useLocation();
  const langs = useLangsMenu();
  const versions = useVersionsMenu();
  const t = useI18n();

  const ordered = [
    ...navList.filter(item => item.position !== 'right'),
    ...navList.filter(item => item.position === 'right')
  ];

  const entries: NavEntry[] = ordered.map(item => {
    if (hasItems(item)) {
      const links = collectLinks(item, pathname);
      return {
        kind: 'menu',
        text: item.text ?? '',
        active: links.some(link => link.active),
        links
      };
    }
    return {
      kind: 'link',
      text: item.text,
      link: hasLink(item) ? item.link : '',
      active: hasLink(item) && matchNavbar(item, pathname),
      lang: 'lang' in item ? item.lang : undefined,
      rel: 'rel' in item ? item.rel : undefined
    };
  });

  if (langs.items.length > 1) {
    entries.push({
      kind: 'menu',
      text: langs.activeValue ?? t('languagesText'),
      active: false,
      links: langs.items.map(item => ({ ...item, active: item.text === langs.activeValue }))
    });
  }
  if (versions.items.length > 1) {
    entries.push({
      kind: 'menu',
      text: versions.activeValue || t('versionsText'),
      active: false,
      links: versions.items.map(item => ({
        ...item,
        active: item.text === versions.activeValue
      }))
    });
  }
  return entries;
};

const linkAttributes = (link: NavLink): Record<string, string | undefined> => ({
  href: toHref(link.link),
  hrefLang: link.lang,
  ...externalLinkAttributes(link.link),
  ...(link.rel ? { rel: link.rel } : {})
});

/** The nav entries as children of `cds-header-nav`. */
export const HeaderNavEntries = ({ entries }: { entries: NavEntry[] }): ReactElement => (
  <>
    {entries.map((entry, index) =>
      entry.kind === 'menu' ? (
        <cds-header-menu
          key={index}
          trigger-content={entry.text}
          menu-label={entry.text}
          is-active={entry.active || undefined}
        >
          {entry.links.map((link, linkIndex) => (
            <cds-header-menu-item
              key={linkIndex}
              {...linkAttributes(link)}
              is-active={link.active || undefined}
              aria-current={link.active ? 'page' : undefined}
            >
              {link.text}
            </cds-header-menu-item>
          ))}
        </cds-header-menu>
      ) : (
        <cds-header-nav-item
          key={index}
          {...linkAttributes(entry)}
          is-active={entry.active || undefined}
          aria-current={entry.active ? 'page' : undefined}
        >
          {entry.text}
        </cds-header-nav-item>
      )
    )}
  </>
);

/**
 * The same entries for the side nav. Carbon shows `cds-header-side-nav-items` only on
 * small screens, where the header menu bar is hidden.
 */
export const SideNavHeaderEntries = ({
  entries
}: {
  entries: NavEntry[];
}): ReactElement | undefined =>
  entries.length === 0 ? undefined : (
    <cds-header-side-nav-items>
      {entries.map((entry, index) =>
        entry.kind === 'menu' ? (
          <cds-side-nav-menu key={index} title={entry.text} active={entry.active || undefined}>
            {entry.links.map((link, linkIndex) => (
              <cds-side-nav-menu-item
                key={linkIndex}
                {...linkAttributes(link)}
                active={link.active || undefined}
                aria-current={link.active ? 'page' : undefined}
              >
                {link.text}
              </cds-side-nav-menu-item>
            ))}
          </cds-side-nav-menu>
        ) : (
          <cds-side-nav-link
            key={index}
            {...linkAttributes(entry)}
            active={entry.active || undefined}
            aria-current={entry.active ? 'page' : undefined}
          >
            {entry.text}
          </cds-side-nav-link>
        )
      )}
    </cds-header-side-nav-items>
  );
