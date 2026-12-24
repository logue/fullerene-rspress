import {
  useActiveMatcher,
  useFrontmatter,
  useI18n,
  usePage,
  useSidebarDynamic
} from '@rspress/core/runtime';
import { parseInlineMarkdownText, renderInlineMarkdown } from '@rspress/core/theme-original';

import { externalLinkAttributes, toHref, useSideNavLinks } from './links';
import { SideNavHeaderEntries, useNavEntries } from './navItems';
import { SideNavSocialLinks } from './socialLinks';

import type { SidebarData } from '@rspress/core';
import type { ReactElement } from 'react';

type SidebarEntry = SidebarData[number];
type GroupEntry = Extract<SidebarEntry, { items: unknown[] }>;

const isDivider = (item: SidebarEntry): item is Extract<SidebarEntry, { dividerType: string }> =>
  'dividerType' in item;
const isSectionHeader = (
  item: SidebarEntry
): item is Extract<SidebarEntry, { sectionHeaderText: string }> => 'sectionHeaderText' in item;
const isGroup = (item: SidebarEntry): item is GroupEntry =>
  'items' in item && Array.isArray(item.items);

type MenuLink = { text: string; link: string };

/**
 * Carbon's side nav menus are one level deep, so pages in nested groups are lifted into
 * the top-level menu that holds them, in order. A group's own page comes first.
 */
const collectMenuLinks = (group: GroupEntry): MenuLink[] => [
  ...(group.link ? [{ text: group.text, link: group.link }] : []),
  ...group.items.flatMap((item): MenuLink[] => {
    if (isGroup(item)) {
      return collectMenuLinks(item);
    }
    if (isDivider(item) || isSectionHeader(item)) {
      return [];
    }
    return 'link' in item && item.link ? [{ text: item.text, link: item.link }] : [];
  })
];

const linkAttributes = (link: string): Record<string, string | undefined> => ({
  href: toHref(link),
  ...externalLinkAttributes(link)
});

/**
 * Whether Rspress shows a sidebar on this page: a doc page whose front matter leaves
 * `sidebar` on. The header uses this to decide which side nav to draw.
 */
export const useHasSidebar = (): boolean => {
  const { page } = usePage();
  const { frontmatter } = useFrontmatter();
  const noSidebarTypes = new Set(['home', '404', 'custom', 'blank']);
  return !noSidebarTypes.has(page.pageType) && (frontmatter.sidebar ?? true) === true;
};

/**
 * Rspress's sidebar as Carbon's side nav.
 *
 * `cds-side-nav` positions itself under the header, so Rspress's sidebar column stays
 * empty and only keeps the space. Opening and closing menus is left to
 * `cds-side-nav-menu`; the theme sets only whether a menu starts open. On small screens
 * the header's menu button opens the side nav, which then also lists the header's nav
 * entries.
 */
export const Sidebar = (): ReactElement => {
  const [sidebarData] = useSidebarDynamic();
  const isActive = useActiveMatcher();
  const entries = useNavEntries();
  const t = useI18n();
  const element = useSideNavLinks();

  return (
    <cds-side-nav ref={element} aria-label={t('menuTitle')} collapse-mode="responsive">
      <cds-side-nav-items>
        <SideNavHeaderEntries entries={entries} />
        {sidebarData.map((item, index) => {
          if (isDivider(item)) {
            // A divider at the very top separates nothing.
            return index === 0 ? undefined : <cds-side-nav-divider key={index} />;
          }
          if (isSectionHeader(item)) {
            // Carbon's side nav has no section heading, so the text sits under a divider,
            // except at the top, where there is nothing above it to divide from.
            return (
              <div key={index}>
                {index === 0 ? undefined : <cds-side-nav-divider />}
                <p {...renderInlineMarkdown(item.sectionHeaderText)} />
              </div>
            );
          }
          if (isGroup(item)) {
            const links = collectMenuLinks(item);
            const active = links.some(link => isActive(link.link));
            return (
              <cds-side-nav-menu
                key={`${item.text}-${String(index)}`}
                title={parseInlineMarkdownText(item.text)}
                active={active || undefined}
                expanded={active || !item.collapsed || undefined}
              >
                {links.map((link, linkIndex) => {
                  const current = isActive(link.link);
                  return (
                    <cds-side-nav-menu-item
                      key={linkIndex}
                      {...linkAttributes(link.link)}
                      active={current || undefined}
                      aria-current={current ? 'page' : undefined}
                    >
                      <span {...renderInlineMarkdown(link.text)} />
                    </cds-side-nav-menu-item>
                  );
                })}
              </cds-side-nav-menu>
            );
          }
          const current = isActive(item.link);
          return (
            <cds-side-nav-link
              key={index}
              {...linkAttributes(item.link)}
              active={current || undefined}
              aria-current={current ? 'page' : undefined}
            >
              <span {...renderInlineMarkdown(item.text)} />
            </cds-side-nav-link>
          );
        })}
        <SideNavSocialLinks />
      </cds-side-nav-items>
    </cds-side-nav>
  );
};
