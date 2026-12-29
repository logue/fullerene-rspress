import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { CJK_STYLESHEET_DIR, cjkStylesheets } from './theme/cjk';
import { withRspressTexts } from './theme/i18n';

import type { RspressPlugin } from '@rspress/core';

/** Plugin name reported to Rspress. */
export const PLUGIN_NAME = '@c60/rspress';

/**
 * Absolute path of the prebuilt theme stylesheet (`dist/style.css`).
 *
 * The stylesheet is plain CSS, so consumers need neither Sass nor `@carbon/styles`.
 * Pages that are not built with Rspress can use it too, through the
 * `@c60/rspress/style.css` export.
 */
export const stylesheetPath: string = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  'style.css'
);

/**
 * Absolute paths of the prebuilt CJK stylesheets (`dist/cjk-<lang>.css`), one per
 * language. The plugin copies them into the site, and the theme's `Layout` links the
 * one for the page language.
 */
export const cjkStylesheetPaths: string[] = Object.values(cjkStylesheets).map(file =>
  path.join(path.dirname(stylesheetPath), file)
);

/**
 * Rspress plugin that applies Fullerene, Logue's theme, a design based on IBM Carbon.
 *
 * @example
 * ```ts
 * import { defineConfig } from '@rspress/core';
 * import { pluginFullerene } from '@c60/rspress';
 *
 * export default defineConfig({
 *   plugins: [pluginFullerene()]
 * });
 * ```
 */
export const pluginFullerene = (): RspressPlugin => ({
  name: PLUGIN_NAME,
  globalStyles: stylesheetPath,
  i18nSource: withRspressTexts,
  builderConfig: {
    output: {
      copy: cjkStylesheetPaths.map(from => ({
        from,
        to: `${CJK_STYLESHEET_DIR}/[name][ext]`
      }))
    }
  }
});
