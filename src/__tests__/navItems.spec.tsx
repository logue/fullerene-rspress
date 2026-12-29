import { describe, expect, it, rs } from 'rstack/test';

import { renderToStaticMarkup } from 'react-dom/server';

import { HeaderNavEntries, type NavEntry } from '@/theme/navItems';

// The real modules need Rspress's build-time virtual modules.
rs.mock('@rspress/core/dist/theme/components/Nav/hooks.js', () => ({}));
rs.mock('@rspress/core/runtime', () => ({}));
rs.mock('@/theme/links', () => ({
  externalLinkAttributes: () => ({}),
  toHref: (link: string) => link
}));

describe('HeaderNavEntries', () => {
  // With `aria-current="page"`, Carbon leaves out the style of the active item.
  it('marks the active entry in the way that Carbon highlights', () => {
    const entries: NavEntry[] = [
      { kind: 'link', text: 'Guide', link: '/guide/', active: true },
      { kind: 'link', text: 'UI', link: '/ui/', active: false },
      {
        kind: 'menu',
        text: 'More',
        active: true,
        links: [{ text: 'API', link: '/api/', active: true }]
      }
    ];
    const html = renderToStaticMarkup(<HeaderNavEntries entries={entries} />);
    expect(html).toContain('href="/guide/" is-active="" aria-current="true"');
    expect(html).toContain('<cds-header-nav-item href="/ui/">');
    expect(html).toContain('href="/api/" is-active="" aria-current="true"');
    expect(html).not.toContain('aria-current="page"');
  });
});
