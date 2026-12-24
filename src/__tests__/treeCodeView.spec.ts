import { describe, expect, it } from 'rstack/test';

import { parseTreeCode } from '@/theme/TreeCodeView';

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
