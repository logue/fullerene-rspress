import type { ReleaseInfo } from './release';

/** What the plugin's `release` option passes to the theme. */
export const getReleaseInfo = (): ReleaseInfo | undefined => {
  // The build puts an object literal here. As the body of an arrow function, it would be
  // read as a block.
  const info = import.meta.env.FULLERENE_RELEASE;
  return info;
};
