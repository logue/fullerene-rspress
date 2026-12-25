import ArrowRightIcon from '@carbon/icons/es/arrow--right/20.js';
import {
  FallbackHeading,
  OverviewGroup as OriginalOverviewGroup,
  renderInlineMarkdown,
  type Group,
  type GroupItem
} from '@rspress/core/theme-original';

import { CarbonIcon } from './CarbonIcon';
import { toHref, useRouterLinks } from './links';

import type { ReactElement } from 'react';

type SubLink = { text: string; link: string };

/** What an item lists under its name: the page's headings, then links set by hand. */
const subLinksOf = ({ link, headers = [], items = [] }: GroupItem): SubLink[] => [
  ...headers.map(({ id, text }) => ({ text, link: `${link}#${id}` })),
  ...items
];

/**
 * An item with links of its own. A clickable tile cannot hold other links, so this is a
 * plain tile whose name is a link too.
 */
const ListTile = ({ item, links }: { item: GroupItem; links: SubLink[] }): ReactElement => (
  <cds-tile>
    <p>
      {item.link ? (
        <a href={toHref(item.link)}>
          <span {...renderInlineMarkdown(item.text)} />
        </a>
      ) : (
        <span {...renderInlineMarkdown(item.text)} />
      )}
    </p>
    <ul>
      {links.map(({ link, text }) => (
        <li key={link}>
          <a href={toHref(link)}>
            <span {...renderInlineMarkdown(text)} />
          </a>
        </li>
      ))}
    </ul>
  </cds-tile>
);

const LinkTile = ({ item }: { item: GroupItem }): ReactElement =>
  item.link ? (
    <cds-clickable-tile href={toHref(item.link)}>
      <p {...renderInlineMarkdown(item.text)} />
      <CarbonIcon icon={ArrowRightIcon} />
    </cds-clickable-tile>
  ) : (
    <cds-tile>
      <p {...renderInlineMarkdown(item.text)} />
    </cds-tile>
  );

/**
 * One group of an overview page: tiles on Carbon's grid. As in Rspress, items that list
 * links come first, in wider tiles.
 */
export const OverviewGroup = ({ group }: { group: Group }): ReactElement => {
  const grid = useRouterLinks<HTMLElement>();

  if (import.meta.env.SSG_MD) {
    return <OriginalOverviewGroup group={group} />;
  }

  const items = group.items.map(item => ({ item, links: subLinksOf(item) }));
  return (
    <>
      <FallbackHeading level={2} title={group.name} />
      <cds-grid ref={grid} narrow full-width>
        {items
          .filter(({ links }) => links.length > 0)
          .map(({ item, links }) => (
            <cds-column key={item.link || item.text} sm="4" md="4" lg="8">
              <ListTile item={item} links={links} />
            </cds-column>
          ))}
        {items
          .filter(({ links }) => links.length === 0)
          .map(({ item }) => (
            <cds-column key={item.link || item.text} sm="4" md="4" lg="8" xlg="4">
              <LinkTile item={item} />
            </cds-column>
          ))}
      </cds-grid>
    </>
  );
};
