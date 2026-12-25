import { beforeEach, describe, expect, it, rs } from 'rstack/test';

import { renderToStaticMarkup } from 'react-dom/server';

import type { ReactNode } from 'react';

import { DocHeader } from '@/theme/DocumentHeader';

const state = rs.hoisted(() => ({ frontmatter: {} as { tag?: string } }));

rs.mock('@rspress/core/runtime', () => ({
  useFrontmatter: () => ({ frontmatter: state.frontmatter }),
  useSite: () => ({ site: { themeConfig: {} } })
}));

rs.mock('@rspress/core/theme', () => ({
  LlmsContainer: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  LlmsCopyButton: () => <button type="button">copy</button>,
  LlmsViewOptions: () => <button type="button">options</button>,
  Tag: ({ tag }: { tag: string }) => <span>{tag}</span>
}));

describe('DocHeader', () => {
  beforeEach(() => {
    state.frontmatter = {};
  });

  it('keeps the title a real h1 and puts the actions on the other side', () => {
    expect(
      renderToStaticMarkup(
        <DocHeader id="intro" actions={<button type="button">Act</button>}>
          Intro
        </DocHeader>
      )
    ).toBe(
      '<cds-page-header-content><h1 id="intro" slot="title" class="rp-toc-include">Intro</h1>' +
        '<div slot="page-actions"><button type="button">Act</button></div></cds-page-header-content>'
    );
  });

  it('shows the tag of the frontmatter, unless the tag is turned off', () => {
    state.frontmatter = { tag: 'new' };
    expect(renderToStaticMarkup(<DocHeader>Intro</DocHeader>)).toContain(
      'Intro <span>new</span></h1>'
    );
    expect(renderToStaticMarkup(<DocHeader tag={false}>Intro</DocHeader>)).toContain('Intro</h1>');
  });

  it('leaves the actions out when they are turned off', () => {
    expect(renderToStaticMarkup(<DocHeader actions={false}>Intro</DocHeader>)).not.toContain(
      'page-actions'
    );
  });
});
