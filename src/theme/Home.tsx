import ArrowRightIcon from '@carbon/icons/es/arrow--right/16.js';
import { normalizeImagePath, useFrontmatter, useSite } from '@rspress/core/runtime';
import { type HomeHeroProps, renderHtmlOrText, SvgWrapper } from '@rspress/core/theme-original';

import { CarbonIcon } from './CarbonIcon';
import { externalLinkAttributes, toHref, useRouterLinks } from './links';

import type { Feature } from '@rspress/core';
import type { ReactElement } from 'react';

/**
 * Rspress's home page parts without their classes.
 *
 * Rspress's `HomeLayout` stays as it is and places these: it imports them from the
 * theme, so the exports here replace Rspress's own. Carbon has no hero component, so the
 * hero is a heading group with Carbon's expressive type, and its actions are
 * `cds-button`s. Features are tiles: `cds-clickable-tile` with a link, `cds-tile`
 * without.
 */

/**
 * Rspress draws its gradient in an element of its own behind the hero. Here the hero
 * section paints it as its background, in Carbon's colours, so no extra element is
 * needed.
 */
export const HomeBackground = (): undefined => undefined;

export const HomeHero = ({
  beforeHeroActions,
  afterHeroActions,
  image
}: HomeHeroProps): ReactElement | undefined => {
  const { frontmatter } = useFrontmatter();
  const actions = useRouterLinks<HTMLDivElement>();
  const hero = frontmatter.hero;
  if (!hero) {
    return undefined;
  }
  const subtitles = hero.text ? hero.text.split('\n').filter(Boolean) : [];
  const imageSource =
    typeof hero.image?.src === 'string'
      ? { light: hero.image.src, dark: hero.image.src }
      : hero.image?.src;

  return (
    <section>
      {hero.badge ? (
        <cds-tag type="blue">
          {typeof hero.badge === 'string' ? (
            hero.badge
          ) : hero.badge.link ? (
            <a href={toHref(hero.badge.link)} {...externalLinkAttributes(hero.badge.link)}>
              {hero.badge.text}
            </a>
          ) : (
            hero.badge.text
          )}
        </cds-tag>
      ) : undefined}
      <hgroup>
        <h1>
          <span {...renderHtmlOrText(hero.name)} />
        </h1>
        {subtitles.map(subtitle => (
          <p key={subtitle} {...renderHtmlOrText(subtitle)} />
        ))}
      </hgroup>
      {hero.tagline ? <p {...renderHtmlOrText(hero.tagline)} /> : undefined}
      {beforeHeroActions}
      {hero.actions && hero.actions.length > 0 ? (
        <div ref={actions}>
          {hero.actions.map(action => (
            <cds-button
              key={action.link}
              href={toHref(action.link)}
              kind={action.theme === 'alt' ? 'secondary' : 'primary'}
              {...externalLinkAttributes(action.link)}
            >
              <span {...renderHtmlOrText(action.text)} />
              <CarbonIcon icon={ArrowRightIcon} slot="icon" />
            </cds-button>
          ))}
        </div>
      ) : undefined}
      {afterHeroActions}
      {image ? (
        <figure>{image}</figure>
      ) : imageSource ? (
        <figure>
          <img
            src={normalizeImagePath(imageSource.light)}
            alt={hero.image?.alt}
            srcSet={hero.image?.srcset?.toString()}
            sizes={hero.image?.sizes?.toString()}
            data-appearance="light"
          />
          <img
            src={normalizeImagePath(imageSource.dark)}
            alt={hero.image?.alt}
            srcSet={hero.image?.srcset?.toString()}
            sizes={hero.image?.sizes?.toString()}
            data-appearance="dark"
          />
        </figure>
      ) : undefined}
    </section>
  );
};

/** Columns a feature takes in a 12-column grid, as Rspress's `span` does. */
const featureColumns = (span: Feature['span']): number =>
  span === 2 || span === 3 || span === 6 ? span : 4;

export const HomeFeature = ({
  features: featuresProperty
}: {
  features?: Feature[];
}): ReactElement | undefined => {
  const { frontmatter } = useFrontmatter();
  const tiles = useRouterLinks<HTMLElement>();
  const features = featuresProperty ?? frontmatter.features;
  if (!features || features.length === 0) {
    return undefined;
  }

  return (
    <section ref={tiles}>
      {features.map(feature => {
        const style = { gridColumn: `span ${String(featureColumns(feature.span))}` };
        const content = (
          <>
            {feature.icon ? <SvgWrapper icon={feature.icon} /> : undefined}
            <h2>{feature.title}</h2>
            <p {...renderHtmlOrText(feature.details)} />
          </>
        );
        return feature.link ? (
          <cds-clickable-tile key={feature.title} href={toHref(feature.link)} style={style}>
            {content}
          </cds-clickable-tile>
        ) : (
          <cds-tile key={feature.title} style={style}>
            {content}
          </cds-tile>
        );
      })}
    </section>
  );
};

export const HomeFooter = (): ReactElement | undefined => {
  const { site } = useSite();
  const message = site.themeConfig.footer?.message;
  return message ? (
    <footer>
      <p {...renderHtmlOrText(message)} />
    </footer>
  ) : undefined;
};
