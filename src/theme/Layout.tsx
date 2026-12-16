import { Head, useLang, withBase } from '@rspress/core/runtime';
import { Layout as OriginalLayout } from '@rspress/core/theme-original';
import { type ComponentProps, type ReactElement, useEffect } from 'react';

import { CJK_STYLESHEET_DIR, cjkStylesheet } from './cjk';
import { loadCarbon } from './loadCarbon';

/**
 * Rspress's layout, plus the client-side loading of Carbon Web Components and the
 * CJK font stylesheet for the page language.
 *
 * The page is rendered with the `cds-*` tags already in place. They upgrade once the
 * modules below are defined in the browser.
 *
 * The CJK stylesheet is a `<link>` in the page head, so it is in the prebuilt HTML,
 * and it changes when a visitor switches the site language. Pages in a language with
 * no CJK face link none.
 */
export const Layout = (props: ComponentProps<typeof OriginalLayout>): ReactElement => {
  useEffect(() => {
    void loadCarbon();
  }, []);

  const stylesheet = cjkStylesheet(useLang());

  return (
    <>
      {stylesheet && (
        <Head>
          <link href={withBase(`/${CJK_STYLESHEET_DIR}/${stylesheet}`)} rel="stylesheet" />
        </Head>
      )}
      <OriginalLayout {...props} />
    </>
  );
};
