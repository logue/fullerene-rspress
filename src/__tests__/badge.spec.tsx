import { describe, expect, it } from 'rstack/test';

import { renderToStaticMarkup } from 'react-dom/server';

import { Badge } from '@/theme/Badge';

describe('Badge', () => {
  it.each([
    ['tip', 'green'],
    ['info', 'blue'],
    ['warning', 'yellow'],
    ['danger', 'red']
  ] as const)("shows %s in Carbon's status color %s", (type, color) => {
    expect(renderToStaticMarkup(<Badge type={type} text="x" />)).toContain(`type="${color}"`);
  });
});
