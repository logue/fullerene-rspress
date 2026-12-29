import { afterEach, describe, expect, it, rs } from 'rstack/test';

import { renderToStaticMarkup } from 'react-dom/server';

import { Prompt } from '@/theme/Prompt';
import { SourceCode } from '@/theme/SourceCode';

// The real modules need Rspress's build-time virtual modules.
let lang = 'en';
rs.mock('@rspress/core/runtime', () => ({
  useI18n: () => (key: string) => key,
  useLang: () => lang
}));
rs.mock('@rspress/core/theme-original', () => ({
  copyToClipboard: () => Promise.resolve(true),
  Prompt: () => <i>original</i>,
  renderInlineMarkdown: (text: string) => ({ children: text })
}));

describe('Prompt', () => {
  afterEach(() => {
    lang = 'en';
  });

  it('has its default texts in the page language', () => {
    lang = 'ja';
    const html = renderToStaticMarkup(<Prompt prompt="Do it" />);
    expect(html).toContain('<p>AI エージェント向け</p><p>エージェント用プロンプト</p>');
    expect(html).toContain('button-label="情報を表示"');
    expect(html).toContain('このテキストは AI ツール向けに書かれています。');
  });

  it('is a tile with an AI label, collapsed at first', () => {
    const html = renderToStaticMarkup(<Prompt title="Set up" description="Copy" prompt="Do it" />);
    expect(html).toMatch(/^<cds-tile data-prompt="">/);
    expect(html).toContain('<cds-ai-label slot="ai-label"');
    expect(html).toContain('<p>Set up</p><p>Copy</p>');
    expect(html).toContain('promptCopyText');
    expect(html).toContain('<pre hidden="">Do it</pre>');
  });

  it('can start expanded and explain itself', () => {
    const html = renderToStaticMarkup(
      <Prompt prompt="Do it" defaultCollapsed={false} explanation="For any agent" />
    );
    expect(html).toContain('<pre>Do it</pre>');
    expect(html).toContain('<p>For any agent</p>');
  });

  it('shows only its children when custom', () => {
    const html = renderToStaticMarkup(
      <Prompt custom>
        <b>Hello</b>
      </Prompt>
    );
    expect(html).toContain('<b>Hello</b>');
    expect(html).not.toContain('<cds-button');
    expect(html).not.toContain('<pre');
  });
});

describe('SourceCode', () => {
  it('is a tertiary button that links to the source', () => {
    const html = renderToStaticMarkup(<SourceCode href="https://example.com/a.ts" />);
    expect(html).toContain('<cds-button kind="tertiary" size="sm" href="https://example.com/a.ts"');
    expect(html).toContain('slot="icon"');
  });
});
