/**
 * The CJK font stylesheets, one per language.
 *
 * The library build emits them next to `style.css` as `cjk-<lang>.css`. The plugin
 * copies them into the site under {@link CJK_STYLESHEET_DIR}, and the theme's
 * `Layout` links all of them on every page, because code can hold any CJK text.
 * They only declare the faces. A browser downloads the font slices that a page uses.
 */

/** Directory, in the site's output, that holds the CJK stylesheets. */
export const CJK_STYLESHEET_DIR = 'c60';

/** Stylesheet file for each language that has a CJK face. */
export const cjkStylesheets = {
  ja: 'cjk-ja.css',
  ko: 'cjk-ko.css',
  zhHans: 'cjk-zh-hans.css',
  zhHant: 'cjk-zh-hant.css'
} as const;
