import { describe, expect, it, rs } from 'rstack/test';

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { parseTreeCode, TreeCodeView } from '@/theme/TreeCodeView';

// The real module needs Rspress's build-time virtual modules.
rs.mock('@rspress/core/runtime', () => ({ useLang: () => 'ja' }));

describe('TreeCodeView', () => {
  it('has its label in the page language', () => {
    const html = renderToStaticMarkup(createElement(TreeCodeView, { code: 'a.ts' }));
    expect(html).toContain('<cds-tree-view label="ディレクトリ構成">');
  });
});

describe('parseTreeCode', () => {
  it('parses nested directories, files, and short branch markers', () => {
    expect(
      parseTreeCode(
        [
          '[your project root]',
          '├── theme',
          '│   └── index.tsx',
          '├ rstack.config.ts or rspress.config.ts',
          '└── ...'
        ].join('\n')
      )
    ).toEqual([
      {
        label: '[your project root]',
        children: [
          {
            label: 'theme',
            children: [{ label: 'index.tsx', children: [] }]
          },
          { label: 'rstack.config.ts or rspress.config.ts', children: [] },
          { label: '...', children: [] }
        ]
      }
    ]);
  });
});
