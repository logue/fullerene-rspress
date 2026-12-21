import { describe, expect, it } from 'rstack/test';

import { createElement, type ComponentProps } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { Callout, CalloutParagraph } from '@/theme/Callout';
import { Tab, Tabs } from '@/theme/Tabs';

describe('Callout', () => {
  it('maps informational containers to kind="info"', () => {
    for (const type of ['tip', 'note', 'info'] as const) {
      const html = renderToStaticMarkup(<Callout type={type}>Body</Callout>);
      expect(html).toContain('<cds-callout-notification kind="info">');
    }
  });

  it('maps cautionary containers to kind="warning"', () => {
    for (const type of ['warning', 'caution', 'danger', 'important'] as const) {
      const html = renderToStaticMarkup(<Callout type={type}>Body</Callout>);
      expect(html).toContain('<cds-callout-notification kind="warning">');
    }
  });

  it('puts the title in the title slot, not the title attribute', () => {
    const html = renderToStaticMarkup(
      <Callout type="tip" title="Heads up">
        Body
      </Callout>
    );
    expect(html).toContain('<span slot="title">Heads up</span>');
    expect(html).not.toContain('title="');
  });

  it('renders Markdown paragraphs as divs only inside callouts', () => {
    const OriginalParagraph = (props: ComponentProps<'p'>) => <p {...props} />;
    const paragraph = createElement(CalloutParagraph, { original: OriginalParagraph }, 'Body');
    const callout = renderToStaticMarkup(<Callout type="tip">{paragraph}</Callout>);
    const regular = renderToStaticMarkup(paragraph);

    expect(callout).toContain('<div>Body</div>');
    expect(regular).toContain('<p>Body</p>');
  });

  it('renders details as an accordion', () => {
    const html = renderToStaticMarkup(<Callout type="details">Body</Callout>);
    expect(html).toContain('<cds-accordion><cds-accordion-item><span slot="title">Details</span>');
  });
});

describe('Tabs', () => {
  const render = (defaultValue?: string) =>
    renderToStaticMarkup(
      <Tabs defaultValue={defaultValue}>
        <Tab label="npm" value="npm">
          npm install
        </Tab>
        <Tab label="pnpm" value="pnpm">
          pnpm add
        </Tab>
      </Tabs>
    );

  it('links every tab to its panel by id', () => {
    const html = render();
    const targets = [...html.matchAll(/target="([^"]+)"/g)].map(match => match[1]);
    expect(targets).toHaveLength(2);
    for (const target of targets) {
      expect(html).toContain(`id="${target}"`);
    }
  });

  it('shows only the selected panel and adds no classes', () => {
    const html = render('pnpm');
    expect(html).toContain('<cds-tabs value="pnpm">');
    expect(html).toMatch(/role="tabpanel" hidden="">npm install/);
    expect(html).toMatch(/role="tabpanel">pnpm add/);
    expect(html).not.toContain('class=');
  });
});
