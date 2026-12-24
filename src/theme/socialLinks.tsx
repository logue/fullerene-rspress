import LaunchIcon from '@carbon/icons/es/launch/20.js';
import BlueskyIcon from '@carbon/icons/es/logo--bluesky/20.js';
import DiscordIcon from '@carbon/icons/es/logo--discord/20.js';
import FacebookIcon from '@carbon/icons/es/logo--facebook/20.js';
import GithubIcon from '@carbon/icons/es/logo--github/20.js';
import InstagramIcon from '@carbon/icons/es/logo--instagram/20.js';
import LinkedinIcon from '@carbon/icons/es/logo--linkedin/20.js';
import MastodonIcon from '@carbon/icons/es/logo--mastodon/20.js';
import NpmIcon from '@carbon/icons/es/logo--npm/20.js';
import SlackIcon from '@carbon/icons/es/logo--slack/20.js';
import TwitterIcon from '@carbon/icons/es/logo--twitter/20.js';
import XIcon from '@carbon/icons/es/logo--x/20.js';
import YoutubeIcon from '@carbon/icons/es/logo--youtube/20.js';
import { useSite } from '@rspress/core/runtime';
import { SocialLinks } from '@rspress/core/theme-original';

import { CarbonIcon, type IconDescriptor } from './CarbonIcon';

import type { SocialLink } from '@rspress/core';
import type { ReactElement } from 'react';

const SOCIAL_ICONS: Record<string, IconDescriptor> = {
  bluesky: BlueskyIcon,
  discord: DiscordIcon,
  facebook: FacebookIcon,
  github: GithubIcon,
  instagram: InstagramIcon,
  linkedin: LinkedinIcon,
  mastodon: MastodonIcon,
  npm: NpmIcon,
  slack: SlackIcon,
  twitter: TwitterIcon,
  x: XIcon,
  youtube: YoutubeIcon
};

/** Social links whose mode is a plain link can be Carbon header actions. */
const isLinkMode = (link: SocialLink): boolean =>
  link.mode === 'link' || link.mode === 'github-stars';

const nameOf = (link: SocialLink): string => (typeof link.icon === 'string' ? link.icon : 'link');

const SocialIcon = ({ name, slot }: { name: string; slot: string }): ReactElement => (
  <CarbonIcon icon={SOCIAL_ICONS[name] ?? LaunchIcon} slot={slot} />
);

const useSocialLinks = (): SocialLink[] => useSite().site.themeConfig.socialLinks ?? [];

/**
 * The social links as header actions. The stylesheet hides them on phones, where
 * `SideNavSocialLinks` shows them instead. Links that open a popup or an image have no
 * Carbon counterpart, so a list that contains one stays Rspress's own, at every width.
 */
export const SocialActions = (): ReactElement => {
  const links = useSocialLinks();
  if (!links.every(link => isLinkMode(link))) {
    return <SocialLinks />;
  }
  return (
    <>
      {links.map(link => {
        const name = nameOf(link);
        return (
          <cds-header-global-action
            key={link.content}
            href={link.content}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={name}
            tooltip-text={name}
            data-social=""
          >
            {/* With `href`, Carbon renders a plain `<a>` that takes no name from the host. */}
            <span>{name}</span>
            <SocialIcon name={name} slot="icon" />
          </cds-header-global-action>
        );
      })}
    </>
  );
};

/** The same links at the end of the side nav, shown only on phones. */
export const SideNavSocialLinks = (): ReactElement | undefined => {
  const links = useSocialLinks();
  if (links.length === 0 || !links.every(link => isLinkMode(link))) {
    return undefined;
  }
  return (
    <div data-social="">
      <cds-side-nav-divider />
      {links.map(link => {
        const name = nameOf(link);
        return (
          <cds-side-nav-link
            key={link.content}
            href={link.content}
            target="_blank"
            rel="noopener noreferrer"
          >
            <SocialIcon name={name} slot="title-icon" />
            {name}
          </cds-side-nav-link>
        );
      })}
    </div>
  );
};
