/**
 * The CJK font stylesheets, one per language.
 *
 * The library build emits them next to `style.css` as `cjk-<lang>.css`. The plugin
 * copies them into the site under {@link CJK_STYLESHEET_DIR}, and the theme's
 * `Layout` links the one for the page language, so other pages never load them.
 * The languages match the `:lang()` rules in `_rspress.scss`.
 */

/** Directory, in the site's output, that holds the CJK stylesheets. */
export const CJK_STYLESHEET_DIR = 'fullerene';

/** Stylesheet file for each primary language subtag that has a CJK face. */
export const cjkStylesheets = {
  ja: 'cjk-ja.css',
  ko: 'cjk-ko.css'
} as const;

/**
 * File name of the CJK stylesheet for a page language (`ja`, `ja-JP`, `ko`, …), or
 * `undefined` for a language that has none.
 */
export const cjkStylesheet = (lang: string | undefined): string | undefined => {
  const primary = lang?.toLowerCase().split('-')[0];
  return primary === 'ja' || primary === 'ko' ? cjkStylesheets[primary] : undefined;
};
