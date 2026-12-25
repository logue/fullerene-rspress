import { describe, expect, it, rs } from 'rstack/test';

import { renderToStaticMarkup } from 'react-dom/server';

import { PageTabs } from '@/theme/PageTabs';

// The real modules need Rspress's build-time virtual modules.
rs.mock('@rspress/core/runtime', () => ({
  useLocation: () => ({ search: '?page=1' }),
  useSearchParams: () => [new URLSearchParams(), rs.fn()]
}));

const PageTab = ({ children }: { label: string; children: string }) => <>{children}</>;

describe('PageTabs', () => {
  const html = renderToStaticMarkup(
    <PageTabs id={'</script>'}>
      <PageTab label="Usage">First</PageTab>
      <PageTab label="Props">Second</PageTab>
    </PageTabs>
  );

  it('has a cds-tab and a panel for each view', () => {
    expect(html).toContain('<cds-tab value="1">Props</cds-tab>');
    expect(html).toContain('aria-label="Props" data-page-tab="1">Second</div>');
  });

  it('selects by value only, starting with the first tab on the server', () => {
    expect(html).toContain('<cds-tabs value="0">');
    expect(html).not.toContain('selected');
  });

  it('keeps the query name from ending the inline script', () => {
    expect(html.match(/<\/script>/g)).toHaveLength(1);
  });
});
