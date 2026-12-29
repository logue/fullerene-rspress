import { describe, expect, it } from 'rstack/test';

import { renderToStaticMarkup } from 'react-dom/server';

import { IconIndicator } from '@/theme/IconIndicator';
import { ShapeIndicator } from '@/theme/ShapeIndicator';

describe('IconIndicator', () => {
  it('leaves the defaults to Carbon', () => {
    expect(renderToStaticMarkup(<IconIndicator kind="failed" label="Failed" />)).toBe(
      '<cds-icon-indicator kind="failed" label="Failed"></cds-icon-indicator>'
    );
  });

  it('passes every option on', () => {
    const html = renderToStaticMarkup(
      <IconIndicator
        kind="in-progress"
        label="Running"
        size={20}
        compact
        iconDescription="Job"
        align="top"
        autoalign
      />
    );
    expect(html).toBe(
      '<cds-icon-indicator kind="in-progress" label="Running" size="20" compact="" ' +
        'icon-description="Job" align="top" autoalign=""></cds-icon-indicator>'
    );
  });
});

describe('ShapeIndicator', () => {
  it('leaves the defaults to Carbon', () => {
    expect(
      renderToStaticMarkup(<ShapeIndicator kind="stable" label="Stable" compact={false} />)
    ).toBe('<cds-shape-indicator kind="stable" label="Stable"></cds-shape-indicator>');
  });

  it('passes every option on', () => {
    const html = renderToStaticMarkup(
      <ShapeIndicator
        kind="high"
        label="High"
        textSize={14}
        compact
        shapeDescription="Severity"
        align="bottom-start"
        autoalign
      />
    );
    expect(html).toBe(
      '<cds-shape-indicator kind="high" label="High" text-size="14" compact="" ' +
        'shape-description="Severity" align="bottom-start" autoalign=""></cds-shape-indicator>'
    );
  });
});
