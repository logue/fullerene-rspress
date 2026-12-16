import { Layout as OriginalLayout } from '@rspress/core/theme-original';
import { type ComponentProps, type ReactElement, useEffect } from 'react';

import { loadCarbon } from './loadCarbon';

/**
 * Rspress's layout, plus the client-side loading of Carbon Web Components.
 *
 * The page is rendered with the `cds-*` tags already in place. They upgrade once the
 * modules below are defined in the browser.
 */
export const Layout = (props: ComponentProps<typeof OriginalLayout>): ReactElement => {
  useEffect(() => {
    void loadCarbon();
  }, []);

  return <OriginalLayout {...props} />;
};
