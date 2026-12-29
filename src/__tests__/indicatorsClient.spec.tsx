// @rstest-environment happy-dom
import { afterEach, describe, expect, it } from 'rstack/test';

import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';

import { IconIndicator } from '@/theme/IconIndicator';
import { ShapeIndicator } from '@/theme/ShapeIndicator';
import { loadCarbon } from '@/theme/loadCarbon';

// Carbon's styles select `[kind]` and `[size]`, but React sets properties on defined elements,
// as it does after navigating to a page in the browser.
describe('indicators rendered in the browser', () => {
  const container = document.createElement('div');
  const root = createRoot(container);

  afterEach(() => {
    flushSync(() => {
      root.render(<></>);
    });
  });

  it('keeps the attributes that Carbon styles', async () => {
    await loadCarbon();
    flushSync(() => {
      root.render(
        <>
          <IconIndicator kind="failed" label="Failed" size={20} />
          <ShapeIndicator kind="stable" label="Stable" textSize={14} />
        </>
      );
    });
    const icon = container.querySelector('cds-icon-indicator');
    const shape = container.querySelector('cds-shape-indicator');
    expect(icon?.getAttribute('kind')).toBe('failed');
    expect(icon?.getAttribute('size')).toBe('20');
    expect(shape?.getAttribute('kind')).toBe('stable');
    expect(shape?.getAttribute('text-size')).toBe('14');
  });

  it('updates the attributes', async () => {
    await loadCarbon();
    flushSync(() => {
      root.render(<IconIndicator kind="in-progress" label="Running" size={20} />);
    });
    flushSync(() => {
      root.render(<IconIndicator kind="succeeded" label="Done" />);
    });
    const icon = container.querySelector('cds-icon-indicator');
    expect(icon?.getAttribute('kind')).toBe('succeeded');
    expect(icon?.hasAttribute('size')).toBe(false);
  });
});
