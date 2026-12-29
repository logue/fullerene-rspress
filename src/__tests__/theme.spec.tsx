import { describe, expect, it, rs } from 'rstack/test';

import { createElement, type ComponentProps, type ComponentType, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { BundlerTabs } from '@/theme/BundlerTabs';
import { Callout, CalloutParagraph } from '@/theme/Callout';
import { CodeBlock } from '@/theme/CodeBlock';
import { Tab, Tabs } from '@/theme/Tabs';

// The real modules need Rspress's build-time virtual modules.
let lang = 'en';
rs.mock('@rspress/core/runtime', () => ({ useLang: () => lang }));
// Here `theme` and `theme-original` are the same file, so one mock serves both.
rs.mock('@rspress/core/theme', () => ({
  IconCodeRstack: () => <svg id="rstack" />,
  IconCodeVite: () => <svg id="vite" />,
  codeBlockIcons: { '.zig': () => <svg id="zig" /> },
  IconCodeFile: () => <svg id="file" />,
  SvgWrapper: ({ icon: Icon }: { icon: ComponentType }) => <Icon />
}));

describe('CodeBlock', () => {
  const TypeScriptIcon = () => <svg id="ts" />;
  const render = (props: ComponentProps<typeof CodeBlock>) =>
    renderToStaticMarkup(<CodeBlock {...props}>code</CodeBlock>);

  it('shows the file name with the icon that Rspress resolved', () => {
    const html = render({ filename: 'a.ts', titleIcon: TypeScriptIcon });
    expect(html).toContain(
      '<figcaption><span aria-hidden="true"><svg id="ts"></svg></span><span>a.ts</span>'
    );
  });

  it('prefers the custom icon of the project and falls back to the file icon', () => {
    expect(render({ filename: 'src/main.ZIG', titleIcon: TypeScriptIcon })).toContain('id="zig"');
    expect(render({ filename: 'unknown' })).toContain('id="file"');
  });

  it('limits the height only of code that gets a "Show more" button', () => {
    const renderLines = (count: number) =>
      renderToStaticMarkup(<CodeBlock>{'a\n'.repeat(count)}</CodeBlock>);
    expect(renderLines(15)).toContain('maxcollapsednumberofrows="0"');
    expect(renderLines(16)).not.toContain('maxcollapsednumberofrows');
  });

  it('has its button texts in the page language', () => {
    lang = 'zh';
    const html = render({});
    lang = 'en';
    expect(html).toContain('show-more-text="展开更多" show-less-text="收起"');
    expect(html).toContain('tooltip-content="复制到剪贴板" feedback="已复制"');
  });

  it('marks light and dark icons', () => {
    const html = render({
      filename: 'a.ts',
      titleIcon: { light: <svg id="l" />, dark: <svg id="d" /> }
    });
    expect(html).toContain('data-appearance="light"><svg id="l">');
    expect(html).toContain('data-appearance="dark"><svg id="d">');
  });

  it('shows a plain title without an icon, and no caption without either', () => {
    expect(render({ title: 'Note' })).toContain('<figcaption><span>Note</span></figcaption>');
    expect(render({})).not.toContain('figcaption');
  });
});

describe('BundlerTabs', () => {
  const render = (children: ReactNode) =>
    renderToStaticMarkup(<BundlerTabs>{children}</BundlerTabs>);

  it('labels the tabs with the icon and name of the bundler', () => {
    const html = render([
      <Tab key="r" value="rstack">
        R
      </Tab>,
      <Tab key="v" value="vite">
        V
      </Tab>,
      <Tab key="o" value="other" label="Other">
        O
      </Tab>
    ]);
    expect(html).toMatch(/<svg id="rstack"[^>]*><\/svg><span>Rstack<\/span>/);
    expect(html).toMatch(/<svg id="vite"[^>]*><\/svg><span>Vite<\/span>/);
    expect(html).toContain('>Other</cds-tab>');
  });

  it('names code blocks after the configuration file of the bundler', () => {
    const html = render([
      <Tab key="r" value="rstack">
        <CodeBlock lang="ts">code</CodeBlock>
      </Tab>,
      <Tab key="v" value="vite">
        <CodeBlock lang="js">code</CodeBlock>
      </Tab>
    ]);
    expect(html).toContain('<svg id="rstack"></svg></span><span>rstack.config.ts</span>');
    expect(html).toContain('<svg id="vite"></svg></span><span>vite.config.ts</span>');
  });

  it('leaves commands, other tabs and named code blocks alone', () => {
    const html = render([
      <Tab key="v" value="vite">
        <CodeBlock lang="sh">code</CodeBlock>
        <CodeBlock lang="ts" filename="src/a.ts">
          code
        </CodeBlock>
        <CodeBlock lang="ts" title="Note">
          code
        </CodeBlock>
      </Tab>,
      <Tab key="o" value="other" label="Other">
        <CodeBlock lang="ts">code</CodeBlock>
      </Tab>
    ]);
    expect(html).not.toContain('vite.config.ts');
    expect(html).toContain('<span>src/a.ts</span>');
    expect(html).toContain('<span>Note</span>');
    expect(html.match(/<figcaption>/g)).toHaveLength(2);
  });
});

describe('Callout', () => {
  it('maps informational containers to kind="info"', () => {
    for (const type of ['tip', 'note', 'info'] as const) {
      const html = renderToStaticMarkup(<Callout type={type}>Body</Callout>);
      expect(html).toContain('<cds-callout-notification kind="info" low-contrast="">');
    }
  });

  it('maps cautionary containers to kind="warning"', () => {
    for (const type of ['warning', 'caution', 'danger', 'important'] as const) {
      const html = renderToStaticMarkup(<Callout type={type}>Body</Callout>);
      expect(html).toContain('<cds-callout-notification kind="warning" low-contrast="">');
    }
  });

  // Carbon renders its `title` slot only when the `title` attribute is set too.
  it('puts the title in the content, not the title slot or attribute', () => {
    const html = renderToStaticMarkup(
      <Callout type="tip" title="Heads up">
        Body
      </Callout>
    );
    expect(html).toContain('<strong>Heads up</strong>');
    expect(html).not.toContain('slot="title"');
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
