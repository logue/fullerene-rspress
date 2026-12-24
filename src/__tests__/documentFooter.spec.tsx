import { beforeEach, describe, expect, it, rs } from 'rstack/test';

import { renderToStaticMarkup } from 'react-dom/server';

import { EditLink, LastUpdated } from '@/theme/DocumentFooter';

const state = rs.hoisted(() => ({
  editLink: undefined as { text: string; link: string } | undefined,
  page: {} as { lastUpdatedTime?: string; lastUpdatedAuthor?: string },
  lastUpdated: true
}));

// The real modules need Rspress's build-time virtual modules.
rs.mock('@rspress/core/runtime', () => ({
  useI18n: () => (key: string) => key,
  usePage: () => ({ page: state.page }),
  useSite: () => ({ site: { themeConfig: { lastUpdated: state.lastUpdated } } })
}));
rs.mock('@rspress/core/theme-original', () => ({ useEditLink: () => state.editLink }));
rs.mock('@/theme/PreviousNextPage', () => ({ PrevNextPage: () => <nav /> }));

beforeEach(() => {
  state.editLink = undefined;
  state.page = {};
  state.lastUpdated = true;
});

describe('EditLink', () => {
  it('is a ghost button with an icon', () => {
    state.editLink = { text: 'Edit this page', link: 'https://example.com/a.md' };
    const html = renderToStaticMarkup(<EditLink />);
    expect(html).toMatch(/^<cds-button kind="ghost"[^>]* href="https:\/\/example\.com\/a\.md"/);
    expect(html).toContain('slot="icon"');
  });

  it('renders nothing without an edit link', () => {
    expect(renderToStaticMarkup(<EditLink />)).toBe('');
  });
});

describe('LastUpdated', () => {
  it('shows the time, and the author when there is one', () => {
    state.page = { lastUpdatedTime: '2026-12-24' };
    expect(renderToStaticMarkup(<LastUpdated />)).toBe('<p>lastUpdatedText: 2026-12-24</p>');
    state.page.lastUpdatedAuthor = 'Ada';
    expect(renderToStaticMarkup(<LastUpdated />)).toContain('2026-12-24 lastUpdatedAuthorText Ada');
  });

  it('renders nothing when it is turned off or the page has no history', () => {
    expect(renderToStaticMarkup(<LastUpdated />)).toBe('');
    state.page = { lastUpdatedTime: '2026-12-24' };
    state.lastUpdated = false;
    expect(renderToStaticMarkup(<LastUpdated />)).toBe('');
  });
});
