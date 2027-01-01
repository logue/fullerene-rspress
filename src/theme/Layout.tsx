import { Head, withBase } from '@rspress/core/runtime';
import { Layout as OriginalLayout } from '@rspress/core/theme-original';
import { type ComponentProps, type ReactElement, useEffect } from 'react';

import { CJK_STYLESHEET_DIR, cjkStylesheets } from './cjk';
import { loadCarbon } from './loadCarbon';

/**
 * Rspress's layout, plus the client-side loading of Carbon Web Components and the
 * CJK font stylesheets.
 *
 * The page is rendered with the `cds-*` tags already in place. They upgrade once the
 * modules below are defined in the browser.
 *
 * The CJK stylesheets are `<link>`s in the page head, so they are in the prebuilt HTML.
 * Every page links all of them: the mono stack lists every CJK face, for code with text
 * in another language than the page's.
 */
export const Layout = (props: ComponentProps<typeof OriginalLayout>): ReactElement => {
  useEffect(() => {
    void loadCarbon();
  }, []);

  return (
    <>
      <Head>
        {Object.values(cjkStylesheets).map(file => (
          <link key={file} href={withBase(`/${CJK_STYLESHEET_DIR}/${file}`)} rel="stylesheet" />
        ))}
      </Head>
      <OriginalLayout {...props} />
    </>
  );
};
