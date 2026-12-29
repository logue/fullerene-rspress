import { describe, expect, it } from 'rstack/test';

import { readFileSync } from 'node:fs';
import path from 'node:path';

import { cjkStylesheetPaths, PLUGIN_NAME, pluginFullerene, stylesheetPath } from '@/index';
import { cjkStylesheet } from '@/theme/cjk';

describe('pluginFullerene', () => {
  it('returns an Rspress plugin with the theme name', () => {
    expect(pluginFullerene().name).toBe(PLUGIN_NAME);
  });

  it('reports the same name as package.json', () => {
    const packageJson = JSON.parse(readFileSync('package.json', 'utf8')) as { name: string };
    expect(PLUGIN_NAME).toBe(packageJson.name);
  });

  it('registers the prebuilt stylesheet as a global style', () => {
    expect(pluginFullerene().globalStyles).toBe(stylesheetPath);
  });

  it('words the 404 page itself', async () => {
    const texts = await pluginFullerene().i18nSource?.({});
    expect(texts?.takeMeHomeText.ja).toBe('ホームに戻る');
  });

  it('resolves the stylesheet next to the module as an absolute path', () => {
    expect(path.isAbsolute(stylesheetPath)).toBe(true);
    expect(path.basename(stylesheetPath)).toBe('style.css');
  });
});

describe('CJK stylesheets', () => {
  it('picks the stylesheet from the primary language subtag', () => {
    expect(cjkStylesheet('ja')).toBe('cjk-ja.css');
    expect(cjkStylesheet('ja-JP')).toBe('cjk-ja.css');
    expect(cjkStylesheet('ko-KR')).toBe('cjk-ko.css');
  });

  it('has no stylesheet for other languages', () => {
    expect(cjkStylesheet('en')).toBeUndefined();
    expect(cjkStylesheet('zh-Hant')).toBeUndefined();
    expect(cjkStylesheet(undefined)).toBeUndefined();
  });

  it('copies every CJK stylesheet into the site', () => {
    const copy = pluginFullerene().builderConfig?.output?.copy;
    expect(
      Array.isArray(copy) ? copy.map(pattern => (pattern as { from: string }).from) : []
    ).toEqual(cjkStylesheetPaths);
    for (const file of cjkStylesheetPaths) {
      expect(path.isAbsolute(file)).toBe(true);
    }
  });
});
