import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { loadRelease } from './githubRelease';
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
 * language. The plugin copies them into the site, and the theme's `Layout` links
 * them on every page.
 */
export const cjkStylesheetPaths: string[] = Object.values(cjkStylesheets).map(file =>
  path.join(path.dirname(stylesheetPath), file)
);

export interface FullereneOptions {
  /**
   * The GitHub repository, as `owner/name`, whose release `ReleaseDownload` offers. The
   * release is read only in a build for a tag in GitHub Actions.
   */
  release?: string;
}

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
export const pluginFullerene = ({ release }: FullereneOptions = {}): RspressPlugin => ({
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
  },
  config: async config => {
    if (!release) {
      return config;
    }
    // In parentheses, so that it can't be read as a block.
    const info = `(${JSON.stringify(await loadRelease(release))})`;
    return {
      ...config,
      builderConfig: {
        ...config.builderConfig,
        source: {
          ...config.builderConfig?.source,
          define: {
            ...config.builderConfig?.source?.define,
            'import.meta.env.FULLERENE_RELEASE': info
          }
        }
      }
    };
  }
});
