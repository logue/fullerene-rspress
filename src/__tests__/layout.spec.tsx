import { describe, expect, it, rs } from 'rstack/test';

import { renderToStaticMarkup } from 'react-dom/server';

import type { ReactNode } from 'react';

import { Layout } from '@/theme/Layout';

// The real modules need Rspress's build-time virtual modules.
rs.mock('@rspress/core/runtime', () => ({
  Head: ({ children }: { children: ReactNode }) => <div id="head">{children}</div>,
  withBase: (path: string) => `/base${path}`
}));
rs.mock('@rspress/core/theme-original', () => ({ Layout: () => <main /> }));
rs.mock('@/theme/loadCarbon', () => ({ loadCarbon: () => Promise.resolve() }));

describe('Layout', () => {
  it('links every CJK stylesheet, whatever the page language', () => {
    const html = renderToStaticMarkup(<Layout />);
    const hrefs = Array.from(html.matchAll(/<link[^>]*href="([^"]*)"/g), match => match[1]);
    expect(hrefs).toEqual([
      '/base/c60/cjk-ja.css',
      '/base/c60/cjk-ko.css',
      '/base/c60/cjk-zh-hans.css',
      '/base/c60/cjk-zh-hant.css'
    ]);
  });
});
