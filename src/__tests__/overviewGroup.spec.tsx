import { describe, expect, it, rs } from 'rstack/test';

import { renderToStaticMarkup } from 'react-dom/server';

import { OverviewGroup } from '@/theme/OverviewGroup';

// The real modules need Rspress's build-time virtual modules.
rs.mock('@/theme/links', () => ({
  toHref: (link: string) => `/base${link}`,
  useRouterLinks: rs.fn()
}));
rs.mock('@rspress/core/theme-original', () => ({
  FallbackHeading: ({ title }: { title: string }) => <h2>{title}</h2>,
  OverviewGroup: () => <i>original</i>,
  renderInlineMarkdown: (text: string) => ({ children: text })
}));

describe('OverviewGroup', () => {
  it('makes an item a clickable tile in a grid column', () => {
    const html = renderToStaticMarkup(
      <OverviewGroup group={{ name: 'UI', items: [{ text: 'Badge', link: '/badge' }] }} />
    );
    expect(html).toContain('<h2>UI</h2><cds-grid');
    expect(html).toMatch(/<cds-column[^>]*><cds-clickable-tile href="\/base\/badge"><p>Badge<\/p>/);
  });

  it('puts items with links first, in plain tiles', () => {
    const html = renderToStaticMarkup(
      <OverviewGroup
        group={{
          name: 'UI',
          items: [
            { text: 'Badge', link: '/badge' },
            { text: 'Tabs', link: '/tabs', headers: [{ id: 'usage', text: 'Usage', depth: 2 }] }
          ]
        }}
      />
    );
    expect(html).toContain('<li><a href="/base/tabs#usage"><span>Usage</span></a></li>');
    expect(html.indexOf('<cds-tile>')).toBeLessThan(html.indexOf('<cds-clickable-tile'));
  });
});
