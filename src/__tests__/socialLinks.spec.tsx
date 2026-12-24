import { beforeEach, describe, expect, it, rs } from 'rstack/test';

import { renderToStaticMarkup } from 'react-dom/server';

import type { SocialLink } from '@rspress/core';

import { SideNavSocialLinks, SocialActions } from '@/theme/socialLinks';

const state = rs.hoisted(() => ({ socialLinks: undefined as SocialLink[] | undefined }));

// The real modules need Rspress's build-time virtual modules.
rs.mock('@rspress/core/runtime', () => ({
  useSite: () => ({ site: { themeConfig: { socialLinks: state.socialLinks } } })
}));
rs.mock('@rspress/core/theme-original', () => ({ SocialLinks: () => <i>original</i> }));

const github: SocialLink = { icon: 'github', mode: 'link', content: 'https://example.com/repo' };

beforeEach(() => {
  state.socialLinks = undefined;
});

describe('social links', () => {
  it('are in both the header and the side nav, marked for the stylesheet', () => {
    state.socialLinks = [github];
    const action = renderToStaticMarkup(<SocialActions />);
    expect(action).toMatch(/^<cds-header-global-action href="https:\/\/example\.com\/repo"/);
    expect(action).toContain('data-social=""');
    const sideNav = renderToStaticMarkup(<SideNavSocialLinks />);
    expect(sideNav).toMatch(/^<div data-social="">/);
    expect(sideNav).toContain('<cds-side-nav-link href="https://example.com/repo"');
  });

  it('stay as Rspress draws them when one is not a plain link', () => {
    state.socialLinks = [github, { icon: 'wechat', mode: 'text', content: 'id' }];
    expect(renderToStaticMarkup(<SocialActions />)).toBe('<i>original</i>');
    expect(renderToStaticMarkup(<SideNavSocialLinks />)).toBe('');
  });

  it('leave nothing in the side nav when there are none', () => {
    expect(renderToStaticMarkup(<SideNavSocialLinks />)).toBe('');
  });
});
