import { describe, expect, it } from 'rstack/test';

import { rspressTexts, themeText, withRspressTexts } from '@/theme/i18n';

describe('themeText', () => {
  it('has every text in Japanese, Chinese and Korean', () => {
    const english = themeText('en');
    for (const lang of ['ja', 'zh', 'zh-Hant', 'ko']) {
      const text = themeText(lang);
      for (const key of Object.keys(english) as (keyof typeof english)[]) {
        expect(text[key], `${lang}: ${key}`).not.toBe(english[key]);
      }
    }
  });

  it('keeps the place of the URL in the question for a chat', () => {
    for (const lang of ['en', 'ja', 'zh', 'zh-Hant', 'ko']) {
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
  });

  it('does not show Simplified Chinese to readers of Traditional Chinese', () => {
    for (const lang of ['zh-TW', 'zh-Hant', 'zh-Hant-HK']) {
      expect(themeText(lang).copied).toBe('已複製');
      expect(themeText(lang).showMore).toBe('顯示更多');
    }
  });
});

describe('withRspressTexts', () => {
  const source = {
    takeMeHomeText: { en: 'Take me home', ja: 'ホームに連れてって', fr: "Retour à l'accueil" },
    menuTitle: { en: 'Menu' }
  };

  it("replaces Rspress's texts and keeps the other languages and keys", () => {
    const texts = withRspressTexts(source);
    expect(texts.takeMeHomeText).toEqual({
      en: 'Return to the home page',
      ja: 'ホームに戻る',
      zh: '返回首页',
      'zh-Hant': '返回首頁',
      'zh-TW': '返回首頁',
      ko: '홈으로 돌아가기',
      fr: "Retour à l'accueil"
    });
    expect(texts.menuTitle).toEqual({ en: 'Menu' });
  });

  it('has every text in each language of the theme', () => {
    for (const [key, texts] of Object.entries(rspressTexts)) {
      expect(Object.keys(texts).toSorted(), key).toEqual(['en', 'ja', 'ko', 'zh', 'zh-Hant']);
    }
  });
});
