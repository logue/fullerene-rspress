import { beforeEach, describe, expect, it, rs } from 'rstack/test';

import { renderToStaticMarkup } from 'react-dom/server';

import { LanguageMenu } from '@/theme/LanguageMenu';
import { flagOf } from '@/theme/flags';

type Item = { text: string; link: string; lang: string; rel: string };

const state = rs.hoisted(() => ({ items: [] as Item[] }));

// The real modules need Rspress's build-time virtual modules.
rs.mock('@rspress/core/dist/theme/components/Nav/hooks.js', () => ({
  useLangsMenu: () => ({ items: state.items, activeValue: '日本語' })
}));
rs.mock('@rspress/core/runtime', () => ({
  useI18n: () => (key: string) => key,
  useLang: () => 'ja'
}));
rs.mock('@/theme/links', () => ({ toHref: (link: string) => link }));

const en: Item = { text: 'English', link: '/', lang: 'en-US', rel: 'alternate' };
const ja: Item = { text: '日本語', link: '', lang: 'ja', rel: 'alternate' };

beforeEach(() => {
  state.items = [en, ja];
});

describe('flagOf', () => {
  it('uses the flag of the language, not of the region', () => {
    expect(['en', 'en-US', 'en-AU'].map(lang => flagOf(lang))).toEqual(['🇬🇧', '🇬🇧', '🇬🇧']);
    expect(['ja', 'ko', 'fr-CA', 'es-MX', 'de'].map(lang => flagOf(lang))).toEqual([
      '🇯🇵',
      '🇰🇷',
      '🇫🇷',
      '🇪🇸',
      '🇩🇪'
    ]);
  });

  it('tells Simplified from Traditional Chinese', () => {
    expect(['zh', 'zh-CN', 'zh-Hans'].map(lang => flagOf(lang))).toEqual(['🇨🇳', '🇨🇳', '🇨🇳']);
    expect(['zh-Hant', 'zh-TW', 'zh-HK'].map(lang => flagOf(lang))).toEqual(['🇹🇼', '🇹🇼', '🇹🇼']);
  });

  it('tells Portuguese from Brazilian Portuguese', () => {
    expect(['pt', 'pt-BR'].map(lang => flagOf(lang))).toEqual(['🇵🇹', '🇧🇷']);
  });

  it('falls back to a globe', () => {
    expect(['', 'xx', 'not a tag'].map(lang => flagOf(lang))).toEqual(['🌐', '🌐', '🌐']);
  });
});

describe('LanguageMenu', () => {
  it('shows the current flag, and a flag and a name for each language', () => {
    const html = renderToStaticMarkup(<LanguageMenu />);
    expect(html).toContain('trigger-content="languagesText: 日本語"');
    expect(html).toMatch(/--c60-flag:[^"]*🇯🇵/);
    expect(html).toContain('data-flag="">🇬🇧</span><span lang="en-US">English</span>');
    expect(html).toContain('data-flag="">🇯🇵</span><span lang="ja">日本語</span>');
    expect(html.match(/aria-current/g)).toHaveLength(1);
  });

  it('is not there on a site with one language', () => {
    state.items = [ja];
    expect(renderToStaticMarkup(<LanguageMenu />)).toBe('');
  });
});
