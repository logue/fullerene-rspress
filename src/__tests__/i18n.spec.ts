import { describe, expect, it, rs } from 'rstack/test';

import { themeText } from '@/theme/i18n';

// The real module needs Rspress's build-time virtual modules.
rs.mock('@rspress/core/runtime', () => ({ useLang: () => 'en' }));

describe('themeText', () => {
  it('has every text in Japanese and Simplified Chinese', () => {
    const english = themeText('en');
    for (const lang of ['ja', 'zh']) {
      const text = themeText(lang);
      for (const key of Object.keys(english) as (keyof typeof english)[]) {
        expect(text[key], `${lang}: ${key}`).not.toBe(english[key]);
      }
    }
  });

  it('keeps the place of the URL in the question for a chat', () => {
    for (const lang of ['en', 'ja', 'zh']) {
      expect(themeText(lang).chatQuestion).toContain('{{url}}');
    }
  });

  it('ignores the region and the case', () => {
    expect(themeText('ja-JP')).toEqual(themeText('ja'));
    expect(themeText('zh-CN')).toEqual(themeText('zh'));
    expect(themeText('zh-Hans')).toEqual(themeText('zh'));
  });

  it('falls back to English', () => {
    expect(themeText('fr')).toEqual(themeText('en'));
    expect(themeText('')).toEqual(themeText('en'));
    expect(themeText('ko').showMore).toBe('Show more');
  });

  it('does not show Simplified Chinese to readers of Traditional Chinese', () => {
    for (const lang of ['zh-TW', 'zh-Hant', 'zh-Hant-HK']) {
      expect(themeText(lang).copied).toBe('已複製');
      expect(themeText(lang).showMore).toBe('Show more');
    }
  });
});
